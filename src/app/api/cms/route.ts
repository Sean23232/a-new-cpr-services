import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { courses, classSessions, posts, testimonials, faqs, inquiries, pages, settings, mediaAssets, users, bookings, auditLogs, resources, emailTemplates, notifications, orders } from "@/db/schema";
import { eq, desc, asc } from "drizzle-orm";
import { requireAdmin, getCurrentUser } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { ensureSeed } from "@/lib/seed";

const tables: Record<string, any> = { courses, sessions: classSessions, posts, testimonials, faqs, inquiries, pages, media: mediaAssets, resources, templates: emailTemplates, notifications, orders };

async function audit(actor: string, action: string, detail = "") { try { await db.insert(auditLogs).values({ actor, action, detail }); } catch {} }

export async function GET(req: NextRequest) {
  await ensureSeed();
  const url = new URL(req.url);
  const entity = url.searchParams.get("entity") || "";
  if (entity === "stats") {
    const admin = await requireAdmin(); const staff = admin ? null : await getCurrentUser(); if (!admin && !(staff && staff.role === "staff")) return NextResponse.json({ error: "Admin only" }, { status: 403 });
    const [b, c, s, p, i, u] = await Promise.all([
      db.select().from(bookings), db.select().from(courses), db.select().from(classSessions),
      db.select().from(posts), db.select().from(inquiries), db.select().from(users),
    ]);
    const sessions = await db.select().from(classSessions);
    const upcoming = sessions.filter(x => x.date >= new Date().toISOString().slice(0, 10) && x.status !== "cancelled").length;
    const pending = b.filter(x => x.status === "pending").length;
    const newInq = i.filter(x => x.status === "new").length;
    // last 6 months bookings by month
    const months: { label: string; count: number }[] = [];
    for (let k = 5; k >= 0; k--) { const dt = new Date(); dt.setMonth(dt.getMonth() - k); const key = dt.toISOString().slice(0, 7); months.push({ label: dt.toLocaleString("en", { month: "short" }), count: b.filter(x => String(x.createdAt).slice(0, 7) === key).length }); }
    const pop: Record<string, number> = {};
    for (const bk of b) { const co = c.find(x => x.id === bk.courseId); const t = co?.title || "Unknown"; pop[t] = (pop[t] || 0) + bk.attendees; }
    const coursePop = Object.entries(pop).map(([name, v]) => ({ name, v })).sort((a, b2) => b2.v - a.v).slice(0, 5);
    const recent = [...b].sort((a: any, b2: any) => new Date(b2.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 6);
    const logs = await db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8).catch(() => [] as any[]);
    const notifs = await db.select().from(notifications).orderBy(desc(notifications.createdAt)).limit(12).catch(() => [] as any[]);
    const ordersRows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100).catch(() => [] as any[]);
    const paidCents = b.filter(x => x.paymentStatus === "paid").reduce((a, x) => a + (x.totalCents || 0), 0);
    return NextResponse.json({ stats: {
      totalBookings: b.length, upcomingClasses: upcoming, totalStudents: u.filter(x => x.role === "student").length,
      publishedCourses: c.filter(x => x.published).length, pending, newInquiries: newInq, totalInquiries: i.length,
      totalStaff: u.filter(x => x.role !== "student").length, paidBookings: b.filter(x => x.paymentStatus === "paid").length,
      paidCents, orders: ordersRows.length, unreadNotifications: notifs.filter(n => !n.read).length,
      totalResources: (await db.select().from(resources).catch(() => [] as any[])).length,
    }, months, coursePop, recent, logs, sessions, notifications: notifs, orders: ordersRows });
  }
  if (entity === "settings") { const rows = await db.select().from(settings); const o: Record<string, string> = {}; rows.forEach(r => o[r.key] = r.value); return NextResponse.json({ settings: o }); }
  {
    const admin = await requireAdmin();
    const staff = admin ? admin : await getCurrentUser();
    if (!staff || !["admin", "staff"].includes((staff as any).role)) {
      return NextResponse.json({ error: "Sign-in required" }, { status: 401 });
    }
  }
  if (entity === "students") { const admin = await requireAdmin(); const staff = admin ? null : await getCurrentUser(); if (!admin && !(staff && staff.role === "staff")) return NextResponse.json({ error: "Admin only" }, { status: 403 }); const rows = await db.select().from(users).orderBy(desc(users.createdAt)); return NextResponse.json({ students: rows.map(r => ({ id: r.id, name: r.name, email: r.email, role: r.role, phone: r.phone, createdAt: r.createdAt })) }); }
  const t = tables[entity];
  if (!t) return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  const rows = await db.select().from(t).orderBy(entity === "faqs" ? asc(faqs.sortOrder) : desc(t.createdAt || courses.createdAt)).catch(async () => db.select().from(t));
  return NextResponse.json({ rows });
}

const STAFF_ENTITIES = ["books", "sessions", "bookings", "inquiries", "notifications", "media", "posts", "testimonials", "faqs", "pages", "resources"];
export async function POST(req: NextRequest) {
  await ensureSeed();
  const admin = await requireAdmin();
  const body = await req.json().catch(() => ({}));
  const { entity, action, id, data } = body;
  // Public inquiry creation
  if (entity === "inquiries" && action === "create") {
    if (!data?.name || !data?.email?.includes("@") || !data?.message) return NextResponse.json({ error: "Name, valid email, and message are required." }, { status: 400 });
    const [row] = await db.insert(inquiries).values({ type: data.type || "contact", name: data.name, email: data.email.toLowerCase(), phone: data.phone || "", subject: data.subject || "", organization: data.organization || "", attendees: parseInt(data.attendees || "0") || 0, preferredDate: data.preferredDate || "", message: data.message }).returning();
    await audit("public", "inquiry.created", `${data.type || "contact"} from ${data.email}`);
    await db.insert(notifications).values({ kind: "inquiry", title: `${data.type === "group" ? "Group training" : "Contact"} inquiry from ${data.name}`, body: `${data.email}${data.organization ? " · " + data.organization : ""} — ${String(data.message).slice(0, 140)}`, link: "inquiries" }).catch(() => {});
    return NextResponse.json({ ok: true, row });
  }
  let actor: any = admin;
  if (!admin) {
    const cu = await getCurrentUser();
    const staffAllowed = cu && cu.role === "staff" && STAFF_ENTITIES.includes(String(body.entity)) && body.entity !== "settings";
    if (!staffAllowed) return NextResponse.json({ error: "Admin sign-in required" }, { status: 403 });
    if (body.action === "delete") return NextResponse.json({ error: "Staff accounts cannot delete records. Ask an administrator." }, { status: 403 });
    actor = cu;
  }
  if (entity === "settings") {
    for (const [k, v] of Object.entries(data || {})) {
      const ex = await db.select().from(settings).where(eq(settings.key, k)).limit(1);
      if (ex.length) await db.update(settings).set({ value: String(v) }).where(eq(settings.key, k)); else await db.insert(settings).values({ key: k, value: String(v) });
    }
    await audit(actor.email, "settings.updated"); return NextResponse.json({ ok: true });
  }
  const t = tables[entity]; if (!t) return NextResponse.json({ error: "Unknown entity" }, { status: 400 });
  if (action === "delete") { await db.delete(t).where(eq(t.id, id)); await audit(actor.email, `${entity}.deleted`, id); return NextResponse.json({ ok: true }); }
  if (action === "duplicate") {
    const src = (await db.select().from(t).where(eq(t.id, id)).limit(1))[0]; if (!src) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const { id: _x, ...rest } = src as any;
    if (entity === "courses") { rest.title = rest.title + " (Copy)"; rest.slug = rest.slug + "-copy-" + Date.now().toString(36); rest.published = false; }
    if (entity === "posts") { rest.title = rest.title + " (Copy)"; rest.slug = rest.slug + "-copy-" + Date.now().toString(36); rest.published = false; }
    if (entity === "pages") { rest.title = rest.title + " (Copy)"; rest.slug = rest.slug + "-copy-" + Date.now().toString(36); }
    const [row] = await (db.insert(t as any) as any).values(rest).returning();
    await audit(actor.email, `${entity}.duplicated`, (row as any).id); return NextResponse.json({ ok: true, row });
  }
  // create / update
  const payload: any = { ...data };
  if (entity === "courses") {
    payload.priceCents = Math.round((parseFloat(String(data.price || data.priceCents || 0)) || 0) * (data.price !== undefined ? 100 : 1)) || data.priceCents || 0;
    if (data.price !== undefined) payload.priceCents = Math.round(parseFloat(String(data.price)) * 100);
    delete payload.price;
    if (typeof payload.objectives === "string") payload.objectives = payload.objectives.split("\n").map((s: string) => s.trim()).filter(Boolean);
    if (!payload.slug) payload.slug = slugify(payload.title || "course");
    payload.published = payload.published === true || payload.published === "true" || payload.published === "on";
    payload.featured = payload.featured === true || payload.featured === "true" || payload.featured === "on";
    payload.capacity = parseInt(payload.capacity || "12");
  }
  if (entity === "posts" && !payload.slug) payload.slug = slugify(payload.title || "article");
  if (entity === "pages" && !payload.slug) payload.slug = slugify(payload.title || "page");
  if (entity === "pages") payload.updatedAt = new Date();
  if (entity === "sessions") { payload.seatsTotal = parseInt(payload.seatsTotal || "12"); payload.seatsBooked = parseInt(payload.seatsBooked || "0"); }
  // strip undefined
  Object.keys(payload).forEach(k => payload[k] === undefined && delete payload[k]);
  if (action === "update" && id) { const [row] = await (db.update(t as any) as any).set(payload).where(eq((t as any).id, id)).returning(); await audit(actor.email, `${entity}.updated`, payload.title || payload.name || id); return NextResponse.json({ ok: true, row }); }
  const [row] = await (db.insert(t as any) as any).values(payload).returning();
  await audit(actor.email, `${entity}.created`, payload.title || payload.name || row.id);
  return NextResponse.json({ ok: true, row });
}
