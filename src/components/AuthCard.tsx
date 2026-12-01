"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { HeartPulse, Lock, Mail, User, Phone } from "lucide-react";
import { inputCls, labelCls } from "./ui";

export default function AuthCard({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const [f, setF] = useState({ name: "", email: "", phone: "", password: "" });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const [resetMsg, setResetMsg] = useState("");
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr(""); setLoading(true);
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: mode, ...f }) });
    const d = await res.json().catch(() => ({})); setLoading(false);
    if (!res.ok) return setErr(d.error || "Something went wrong.");
    router.push(d.user?.role === "admin" ? "/admin" : "/student/dashboard"); router.refresh();
  }
  async function reset() {
    if (!f.email.includes("@")) return setErr("Enter your email above, then tap “Forgot password”.");
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "reset", email: f.email }) });
    const d = await res.json().catch(() => ({})); setResetMsg(d.message || "Reset instructions requested.");
  }
  return (
    <div className="min-h-[70vh] bg-mist grid place-items-center px-4 py-14">
      <div className="w-full max-w-md bg-white rounded-[26px] border border-sky/60 shadow-[0_24px_60px_rgba(41,47,88,.10)] p-8 fade-up">
        <Link href="/" className="flex items-center gap-3 justify-center">
          <span className="w-11 h-11 rounded-2xl grid place-items-center relative"><img src="/brand/anew-mark.png" alt="ANEW CPR Services logo" className="w-16 h-16 object-contain" /></span>
          <span className="leading-none text-left"><span className="font-display text-[23px] text-navy block">ANEW</span><span className="text-[10px] font-bold tracking-[0.18em] text-slate2 uppercase">CPR Services</span></span>
        </Link>
        <h1 className="font-display text-2xl text-navy text-center mt-6">{mode === "login" ? "Welcome Back" : "Create Your Account"}</h1>
        <p className="text-sm text-slate2 text-center mt-1.5">{mode === "login" ? "Sign in to view bookings and manage your training." : "Track bookings, classes, and registration status in one place."}</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          {mode === "register" && <>
            <div><label className={labelCls}>Full Name</label><div className="relative"><User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input required value={f.name} onChange={e => set("name", e.target.value)} placeholder="Your name" className={inputCls + " pl-10"} /></div></div>
            <div><label className={labelCls}>Phone (optional)</label><div className="relative"><Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={f.phone} onChange={e => set("phone", e.target.value)} placeholder="(615) …" className={inputCls + " pl-10"} /></div></div>
          </>}
          <div><label className={labelCls}>Email</label><div className="relative"><Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input required type="email" value={f.email} onChange={e => set("email", e.target.value)} placeholder="you@example.com" className={inputCls + " pl-10"} /></div></div>
          <div><label className={labelCls}>Password</label><div className="relative"><Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input required type="password" value={f.password} onChange={e => set("password", e.target.value)} placeholder={mode === "register" ? "At least 6 characters" : "Your password"} className={inputCls + " pl-10"} /></div></div>
          {err && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
          {resetMsg && <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">{resetMsg}</p>}
          <button disabled={loading} className="w-full bg-crimson hover:bg-crimson-dark disabled:opacity-50 text-white font-bold py-3.5 rounded-full transition">{loading ? "Please wait…" : mode === "login" ? "Sign In" : "Create Account"}</button>
        </form>
        {mode === "login" && <button onClick={reset} className="block mx-auto text-sm font-semibold text-slate2 hover:text-crimson mt-3 underline underline-offset-4">Forgot password?</button>}
        <p className="text-sm text-center text-slate2 mt-5">
          {mode === "login" ? <>New to ANEW? <Link href="/student/register" className="font-bold text-crimson">Create an account</Link></> : <>Already registered? <Link href="/student/login" className="font-bold text-crimson">Sign in</Link></>}
        </p>
        <div className="mt-4 text-center text-[12px] text-slate2">Team member? <Link href="/admin/login" className="font-semibold text-crimson">Staff & admin sign-in</Link></div>
        <div className="mt-4 bg-mist rounded-xl px-4 py-3 text-[12px] text-slate2 leading-relaxed">
          <b className="text-ink">Demo accounts</b> — Student: student@anewcprservices.com / Student123! · Admin: admin@anewcprservices.com / Admin123! · Staff: staff@anewcprservices.com / Staff123!
        </div>
      </div>
    </div>
  );
}
