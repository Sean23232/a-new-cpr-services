"use client";
import { useState } from "react";
import AccountShell, { useStudent } from "@/components/AccountShell";
import { inputCls, labelCls } from "@/components/ui";
import { CheckCircle2, Lock } from "lucide-react";

export default function Page() {
  const { user, loading } = useStudent();
  const [form, setForm] = useState({ name: "", phone: "" });
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [pwMsg, setPwMsg] = useState(""); const [pwErr, setPwErr] = useState("");
  if (loading) return <div className="bg-mist min-h-screen grid place-items-center text-slate2 font-medium">Loading…</div>;
  if (!user) return null;
  const phone = form.phone !== "" ? form.phone : (user.phone || "");

  async function save(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setErr("");
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "updateProfile", name: form.name || user!.name, phone }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setErr(d.error || "Could not save your profile.");
    setMsg("Profile updated."); setTimeout(() => window.location.reload(), 700);
  }
  async function changePassword(e: React.FormEvent) {
    e.preventDefault(); setPwMsg(""); setPwErr("");
    if (pw.next.length < 8) return setPwErr("Choose a password with at least 8 characters.");
    if (pw.next !== pw.confirm) return setPwErr("The new passwords do not match.");
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "changePassword", current: pw.current, next: pw.next }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setPwErr(d.error || "Could not update your password.");
    setPwMsg("Password updated. Use your new password next time you sign in."); setPw({ current: "", next: "", confirm: "" });
  }

  return (
    <AccountShell user={user}>
      <h1 className="font-display text-[32px] text-navy mb-1">My Profile</h1>
      <p className="text-slate2 mb-6 text-[14px]">Keep your contact details current so ANEW can reach you about class changes.</p>
      <form onSubmit={save} className="bg-white rounded-[22px] border border-sky/50 p-7 max-w-xl space-y-4">
        <div><label className={labelCls}>Full name</label><input defaultValue={user.name} onChange={e => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
        <div><label className={labelCls}>Email (sign-in)</label><input value={user.email} disabled className={inputCls + " bg-mist text-slate2"} /></div>
        <div><label className={labelCls}>Phone</label><input defaultValue={user.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="(Optional)" /></div>
        <div><label className={labelCls}>Account type</label><p className="text-sm font-semibold text-navy bg-mist rounded-xl px-4 py-3 capitalize">{user.role} account</p></div>
        {msg && <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3"><CheckCircle2 size={16} />{msg}</p>}
        {err && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
        <button className="bg-navy hover:bg-crimson text-white font-semibold px-7 py-3 rounded-full text-sm transition">Save Changes</button>
      </form>

      <form onSubmit={changePassword} className="bg-white rounded-[22px] border border-sky/50 p-7 max-w-xl space-y-4 mt-5">
        <h2 className="font-display text-[22px] text-navy flex items-center gap-2"><Lock size={18} className="text-crimson" />Change Password</h2>
        <div><label className={labelCls}>Current password</label><input type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} className={inputCls} /></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className={labelCls}>New password</label><input type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} className={inputCls} /></div>
          <div><label className={labelCls}>Confirm new password</label><input type="password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} className={inputCls} /></div>
        </div>
        {pwMsg && <p className="flex items-center gap-2 text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3"><CheckCircle2 size={16} />{pwMsg}</p>}
        {pwErr && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{pwErr}</p>}
        <button className="border border-sky text-navy hover:border-navy font-semibold px-7 py-3 rounded-full text-sm transition">Update Password</button>
      </form>
    </AccountShell>
  );
}
