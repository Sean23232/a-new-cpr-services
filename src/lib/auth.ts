import { cookies } from "next/headers";
import { createHash } from "crypto";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export function hashPassword(pw: string) {
  return createHash("sha256").update("anew-salt-2026::" + pw).digest("hex");
}
export async function setSession(userId: string) {
  const c = await cookies();
  c.set("anew_session", userId, { httpOnly: true, path: "/", maxAge: 60 * 60 * 24 * 7, sameSite: "lax" });
}
export async function clearSession() {
  const c = await cookies();
  c.delete("anew_session");
}
export async function getCurrentUser() {
  const c = await cookies();
  const id = c.get("anew_session")?.value;
  if (!id) return null;
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0] || null;
}
export async function requireAdmin() {
  const u = await getCurrentUser();
  return u && u.role === "admin" ? u : null;
}
export function publicUser(u: any) {
  if (!u) return null;
  return { id: u.id, name: u.name, email: u.email, role: u.role, phone: u.phone || "" };
}
export { money, slugify } from "./utils";
