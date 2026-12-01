import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users, auditLogs } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin, getCurrentUser } from "@/lib/auth";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrators only" }, { status: 403 });
  const rows = await db.select().from(users).orderBy(desc(users.createdAt));
  return NextResponse.json({ staff: rows.map(r => ({ id: r.id, name: r.name, email: r.email, role: r.role, phone: r.phone, createdAt: r.createdAt })) });
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Administrators only" }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  if (body.action === "role") {
    const target = (await db.select().from(users).where(eq(users.id, body.id)).limit(1))[0];
    if (!target) return NextResponse.json({ error: "Account not found" }, { status: 404 });
    if (!["admin", "staff", "student"].includes(body.role)) return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    if (target.id === admin.id && body.role !== "admin") return NextResponse.json({ error: "You cannot remove your own administrator access." }, { status: 400 });
    if (target.role === "admin" && body.role !== "admin") {
      const admins = await db.select().from(users).where(eq(users.role, "admin"));
      if (admins.length <= 1) return NextResponse.json({ error: "At least one administrator account must remain." }, { status: 400 });
    }
    await db.update(users).set({ role: body.role }).where(eq(users.id, body.id));
    await db.insert(auditLogs).values({ actor: admin.email, action: "staff.role_changed", detail: `${target.email} → ${body.role}` });
    return NextResponse.json({ ok: true });
  }
  if (body.action === "delete") {
    const target = (await db.select().from(users).where(eq(users.id, body.id)).limit(1))[0];
    if (!target) return NextResponse.json({ error: "Account not found" }, { status: 404 });
    if (target.id === admin.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    await db.delete(users).where(eq(users.id, body.id));
    await db.insert(auditLogs).values({ actor: admin.email, action: "staff.deleted", detail: target.email });
    return NextResponse.json({ ok: true });
  }
  const me = await getCurrentUser();
  return NextResponse.json({ user: me ? { id: me.id, name: me.name, email: me.email, role: me.role } : null });
}
