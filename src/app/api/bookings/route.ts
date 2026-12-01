import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, classSessions, courses, orders, notifications } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { ensureSeed, getSettings } from "@/lib/seed";

function ref() { return "ANEW-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10); }

export async function GET(req: NextRequest) {
  await ensureSeed();
  const u = await getCurrentUser();
  const url = new URL(req.url);
  const mine = url.searchParams.get("mine");
  let rows;
  if (u?.role === "admin") rows = await db.select().from(bookings).orderBy(desc(bookings.createdAt));
  else if (mine && u) rows = await db.select().from(bookings).where(eq(bookings.userId, u.id)).orderBy(desc(bookings.createdAt));
  else if (mine) return NextResponse.json({ bookings: [] });
  else return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  // enrich with course title
  const cs = await db.select().from(courses);
  const enriched = rows.map(b => ({ ...b, courseTitle: cs.find(c => c.id === b.courseId)?.title || "Course", courseSlug: cs.find(c => c.id === b.courseId)?.slug || "" }));
  return NextResponse.json({ bookings: enriched });
}

export async function POST(req: NextRequest) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  // Admin updates
  if (body.action === "update") {
    const admin = await requireAdmin(); if (!admin) return NextResponse.json({ error: "Admin only" }, { status: 403 });
    const { id, status, paymentStatus, internalNotes, attendees, sessionId } = body;
    const cur = (await db.select().from(bookings).where(eq(bookings.id, id)).limit(1))[0];
    if (!cur) return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    // seat accounting when cancelling / rescheduling
    if (status === "cancelled" && cur.status !== "cancelled" && cur.sessionId) {
      const s = (await db.select().from(classSessions).where(eq(classSessions.id, cur.sessionId)).limit(1))[0];
      if (s) await db.update(classSessions).set({ seatsBooked: Math.max(0, s.seatsBooked - cur.attendees) }).where(eq(classSessions.id, s.id));
    }
    if (sessionId && sessionId !== cur.sessionId && status !== "cancelled") {
      const ns = (await db.select().from(classSessions).where(eq(classSessions.id, sessionId)).limit(1))[0];
      if (!ns) return NextResponse.json({ error: "New session not found" }, { status: 404 });
      if (ns.seatsBooked + cur.attendees > ns.seatsTotal) return NextResponse.json({ error: "New session does not have enough seats." }, { status: 409 });
      if (cur.sessionId) { const os = (await db.select().from(classSessions).where(eq(classSessions.id, cur.sessionId)).limit(1))[0]; if (os) await db.update(classSessions).set({ seatsBooked: Math.max(0, os.seatsBooked - cur.attendees) }).where(eq(classSessions.id, os.id)); }
      await db.update(classSessions).set({ seatsBooked: ns.seatsBooked + cur.attendees }).where(eq(classSessions.id, ns.id));
    }
    await db.update(bookings).set({
      ...(status ? { status } : {}), ...(paymentStatus ? { paymentStatus } : {}),
      ...(internalNotes !== undefined ? { internalNotes } : {}),
      ...(sessionId ? { sessionId } : {}),
    }).where(eq(bookings.id, id));
    return NextResponse.json({ ok: true });
  }
  if (body.action === "requestChange") {
    const u = await getCurrentUser(); if (!u) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
    await db.update(bookings).set({ status: body.kind === "cancel" ? "cancel_requested" : "reschedule_requested", notes: (body.note || "") }).where(eq(bookings.id, body.id));
    return NextResponse.json({ ok: true });
  }

  // Create booking(s) — single or cart checkout
  const items: any[] = body.items || [body];
  const s = await getSettings();
  const taxRate = parseFloat(s.taxRate || "0.0975");
  const u = await getCurrentUser();
  const created: any[] = [];
  for (const it of items) {
    const session = (await db.select().from(classSessions).where(eq(classSessions.id, it.sessionId)).limit(1))[0];
    if (!session) return NextResponse.json({ error: "Selected class session not found. Please choose another date." }, { status: 404 });
    if (session.status === "cancelled") return NextResponse.json({ error: "That class has been cancelled." }, { status: 409 });
    const course = (await db.select().from(courses).where(eq(courses.id, session.courseId)).limit(1))[0];
    if (!course) return NextResponse.json({ error: "Course not found." }, { status: 404 });
    const attendees = Math.max(1, parseInt(it.attendees || "1"));
    // Server-side capacity check (re-read inside loop)
    const fresh = (await db.select().from(classSessions).where(eq(classSessions.id, session.id)).limit(1))[0];
    if (fresh.seatsBooked + attendees > fresh.seatsTotal) return NextResponse.json({ error: `Not enough seats remain for “${course.title}” on ${fresh.date}. Only ${fresh.seatsTotal - fresh.seatsBooked} seat(s) left.` }, { status: 409 });
    const subtotal = course.priceCents * attendees;
    const tax = Math.round(subtotal * taxRate);
    const r = ref();
    const [b] = await db.insert(bookings).values({
      ref: r, userId: u?.id || null, courseId: course.id, sessionId: session.id,
      studentName: body.studentName || it.studentName || "", email: (body.email || it.email || "").toLowerCase(),
      phone: body.phone || it.phone || "", attendees, attendeeNames: body.attendeeNames || it.attendeeNames || "",
      status: "pending", paymentStatus: "pending", paymentMode: s.paymentMode === "stripe_test" ? "stripe_test" : "registration_request",
      totalCents: subtotal + tax, taxCents: tax, notes: body.notes || "",
    }).returning();
    await db.update(classSessions).set({ seatsBooked: fresh.seatsBooked + attendees }).where(eq(classSessions.id, session.id));
    await db.insert(orders).values({ bookingRef: r, email: b.email, subtotalCents: subtotal, taxCents: tax, totalCents: subtotal + tax, status: "pending_confirmation", paymentMode: b.paymentMode, itemsJson: [{ courseId: course.id, title: course.title, sessionId: session.id, date: session.date, attendees, priceCents: course.priceCents }] });
    created.push({ ...b, courseTitle: course.title, date: session.date, time: session.startTime });
    await db.insert(notifications).values({ kind: "booking", title: `New registration — ${course.title}`, body: `${b.studentName} (${b.email}) requested ${attendees} seat(s) for ${session.date} at ${session.startTime}. Ref ${b.ref}.`, link: "bookings" }).catch(() => {});
  }
  return NextResponse.json({ ok: true, bookings: created, paymentMode: created[0]?.paymentMode });
}
