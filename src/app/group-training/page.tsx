"use client";
import { useState } from "react";
import { Eyebrow, inputCls, labelCls } from "@/components/ui";
import { Building2, Users, CalendarDays, CheckCircle2, Send } from "lucide-react";

export default function GroupTraining() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", organization: "", attendees: "10", preferredDate: "", subject: "Group Training Inquiry", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setForm({ ...form, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setStatus("sending"); setErr("");
    const res = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "inquiries", action: "create", data: { ...form, type: "group" } }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setStatus("error"); setErr(d.error || "Something went wrong. Please try again."); return; }
    setStatus("done");
  }

  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-navy text-white relative overflow-hidden">
        <img src="https://images.pexels.com/photos/30902100/pexels-photo-30902100.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <Eyebrow>Group & Organizational Training</Eyebrow>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.05] mt-4 max-w-3xl">Prepare Your Team.<br />Strengthen Your Workplace.</h1>
          <p className="text-slate-300 text-lg mt-5 max-w-2xl leading-relaxed">Bring practical CPR, first aid, and safety training to your organization — tailored to your people, your space, and your schedule.</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[1fr_520px] gap-10 items-start">
        <div className="space-y-5">
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: Building2, t: "Tailored to Your Setting", d: "Sessions shaped around your workplace, group size, and goals." },
              { icon: Users, t: "Train Together", d: "A shared learning experience that builds team readiness and confidence." },
              { icon: CalendarDays, t: "Flexible Scheduling", d: "Choose a preferred date and tell us your constraints — we'll work with you." },
            ].map(x => (
              <div key={x.t} className="bg-white rounded-2xl border border-sky/50 p-6">
                <x.icon size={24} className="text-crimson" /><h3 className="font-display font-semibold text-navy mt-3">{x.t}</h3><p className="text-sm text-slate2 mt-1.5 leading-relaxed">{x.d}</p>
              </div>
            ))}
          </div>
          <div className="bg-white rounded-[24px] border border-sky/50 p-8">
            <h2 className="font-display text-2xl text-navy">Why Organizations Choose Group Training</h2>
            <ul className="mt-5 space-y-3.5">
              {[
                "Team members practice together in scenarios relevant to their actual environment",
                "One coordinated session instead of coordinating many individual registrations",
                "A visible investment in staff confidence, morale, and workplace readiness",
                "Direct conversation with ANEW to shape content, timing, and group size",
              ].map(t => <li key={t} className="flex gap-3 text-[15px] leading-relaxed"><CheckCircle2 size={19} className="text-crimson shrink-0 mt-0.5" />{t}</li>)}
            </ul>
            <p className="text-sm text-slate2 mt-6 bg-mist rounded-xl px-4 py-3 leading-relaxed">Suitable for offices, schools, childcare settings, faith communities, clubs, and community groups. Tell us about your organization in the inquiry form and we'll reply with options.</p>
          </div>
          <img src="https://images.pexels.com/photos/33317471/pexels-photo-33317471.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" alt="Learners practicing CPR together during a training session" className="rounded-[24px] w-full h-72 object-cover shadow-lg" loading="lazy" />
        </div>

        <div className="bg-white rounded-[24px] border border-sky/60 shadow-[0_20px_50px_rgba(16,29,50,.10)] p-7 sm:p-8 lg:sticky lg:top-24">
          {status === "done" ? (
            <div className="text-center py-8 fade-up">
              <span className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center"><CheckCircle2 size={32} /></span>
              <h2 className="font-display text-2xl text-navy mt-4">Inquiry Received</h2>
              <p className="text-slate2 text-sm leading-relaxed mt-2">Thank you — your group training inquiry is with the ANEW team. We'll reply to <b className="text-ink">{form.email}</b> to discuss options for {form.organization || "your organization"}.</p>
              <button onClick={() => { setStatus("idle"); setForm({ name: "", email: "", phone: "", organization: "", attendees: "10", preferredDate: "", subject: "Group Training Inquiry", message: "" }); }} className="mt-6 border border-sky font-bold text-sm px-6 py-3 rounded-full hover:border-crimson hover:text-crimson">Send Another Inquiry</button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl text-navy">Request Group Training</h2>
              <p className="text-sm text-slate2 mt-1.5">Tell us about your group — we reply personally to every inquiry.</p>
              <form onSubmit={submit} className="mt-6 space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className={labelCls}>Contact Person *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Your full name" className={inputCls} /></div>
                  <div><label className={labelCls}>Organization *</label><input required value={form.organization} onChange={e => set("organization", e.target.value)} placeholder="Organization name" className={inputCls} /></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className={labelCls}>Email *</label><input required type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="you@organization.org" className={inputCls} /></div>
                  <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="(Optional)" className={inputCls} /></div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div><label className={labelCls}>Number of Attendees</label><input type="number" min="1" value={form.attendees} onChange={e => set("attendees", e.target.value)} className={inputCls} /></div>
                  <div><label className={labelCls}>Preferred Date</label><input type="date" value={form.preferredDate} onChange={e => set("preferredDate", e.target.value)} className={inputCls} /></div>
                </div>
                <div><label className={labelCls}>Additional Requirements</label><textarea rows={4} value={form.message} onChange={e => set("message", e.target.value)} placeholder="Tell us about your group, location, timing constraints, and what you'd like to cover…" className={inputCls} /></div>
                {err && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
                <button disabled={status === "sending"} className="w-full bg-navy hover:bg-crimson disabled:opacity-50 text-white font-semibold py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition">{status === "sending" ? "Sending…" : <><Send size={16} /> Submit Inquiry</>}</button>
                <p className="text-[12px] text-slate2 text-center">Your inquiry goes directly to the ANEW team and appears in the admin dashboard.</p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
