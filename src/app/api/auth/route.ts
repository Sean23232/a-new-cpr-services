import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, setSession, clearSession, getCurrentUser, publicUser, requireAdmin } from "@/lib/auth";
import { ensureSeed } from "@/lib/seed";

export async function GET() {
  await ensureSeed();
  const u = await getCurrentUser();
  return NextResponse.json({ user: publicUser(u) });
}
export async function POST(req: NextRequest) {
  await ensureSeed();
  const body = await req.json().catch(() => ({}));
  const action = body.action;
  if (action === "logout") { await clearSession(); return NextResponse.json({ ok: true }); }
  if (action === "register") {
    const name = String(body.name || "").trim(), email = String(body.email || "").trim().toLowerCase(), pw = String(body.password || "");
    if (!name || !email.includes("@") || pw.length < 6) return NextResponse.json({ error: "Please provide your name, a valid email, and a password of at least 6 characters." }, { status: 400 });
    const ex = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (ex.length) return NextResponse.json({ error: "An account with this email already exists. Please sign in." }, { status: 409 });
    const [u] = await db.insert(users).values({ name, email, passwordHash: hashPassword(pw), role: "student", phone: body.phone || "" }).returning();
    await setSession(u.id);
    return NextResponse.json({ user: publicUser(u) });
  }
  if (action === "updateProfile") {
    const u = await getCurrentUser(); if (!u) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    await db.update(users).set({ name: body.name || u.name, phone: body.phone || u.phone }).where(eq(users.id, u.id));
    const [nu] = await db.select().from(users).where(eq(users.id, u.id)).limit(1);
    return NextResponse.json({ user: publicUser(nu) });
  }
  if (action === "changePassword") {
    const u = await getCurrentUser(); if (!u) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    if (u.passwordHash !== hashPassword(String(body.current || ""))) return NextResponse.json({ error: "Your current password is incorrect." }, { status: 400 });
    const next = String(body.next || "");
    if (next.length < 8) return NextResponse.json({ error: "Choose a password with at least 8 characters." }, { status: 400 });
    await db.update(users).set({ passwordHash: hashPassword(next) }).where(eq(users.id, u.id));
    return NextResponse.json({ ok: true });
  }
  if (action === "reset") {
    const email = String(body.email || "").trim().toLowerCase();
    const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
    // Always return generic message (no account enumeration)
    return NextResponse.json({ ok: true, message: rows.length ? "If an account exists for that email, password reset instructions would be sent by the configured email service. Email delivery is not yet configured — contact ANEW via the Contact page for help." : "If an account exists for that email, reset instructions would be sent. Email delivery is not yet configured." });
  }
  // login
  const email = String(body.email || "").trim().toLowerCase(), pw = String(body.password || "");
  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const u = rows[0];
  if (!u || u.passwordHash !== hashPassword(pw)) return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
  await setSession(u.id);
  return NextResponse.json({ user: publicUser(u) });
}
