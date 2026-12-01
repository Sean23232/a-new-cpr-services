"use client";
import { useEffect, useState } from "react";
import { Eyebrow, inputCls, labelCls } from "@/components/ui";
import { Mail, MapPin, Clock, Send, CheckCircle2, Phone } from "lucide-react";

export default function Contact() {
  const [s, setS] = useState<Record<string, string>>({});
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [err, setErr] = useState("");
  const set = (k: string, v: string) => setForm({ ...form, [k]: v });
  useEffect(() => { fetch("/api/cms?entity=settings").then(r => r.json()).then(d => setS(d.settings || {})).catch(() => {}); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setStatus("sending"); setErr("");
    const res = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "inquiries", action: "create", data: { ...form, type: "contact" } }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) { setStatus("error"); setErr(d.error || "Something went wrong. Please try again."); return; }
    setStatus("done");
  }
  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-navy text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="font-display text-4xl sm:text-5xl mt-3">We're Here to Help You Prepare</h1>
          <p className="text-slate-300 text-lg mt-4 max-w-2xl leading-relaxed">Questions about classes, group training, or registration? Send a message and the ANEW team will reply personally.</p>
        </div>
      </section>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid lg:grid-cols-[380px_1fr] gap-8 items-start">
        <div className="space-y-4">
          {[
            { icon: Mail, t: "Email Us", v: s.email || "hello@anewcprservices.com", d: "We reply to every message personally." },
            { icon: Phone, t: "Phone", v: s.phone || "Via contact form", d: "Share your number and we'll call you back." },
            { icon: MapPin, t: "Training Area", v: s.location || "Nashville, TN area", d: "Exact class location confirmed at registration." },
            { icon: Clock, t: "Business Hours", v: s.hours || "Confirmed at registration", d: "Class times vary by session." },
          ].map(x => (
            <div key={x.t} className="bg-white rounded-2xl border border-sky/50 p-6 flex gap-4">
              <span className="w-11 h-11 rounded-xl bg-softred text-crimson grid place-items-center shrink-0"><x.icon size={20} /></span>
              <div><h3 className="font-display font-semibold text-navy">{x.t}</h3><p className="font-semibold text-[15px] mt-0.5 break-all">{x.v}</p><p className="text-sm text-slate2 mt-0.5">{x.d}</p></div>
            </div>
          ))}
          <div className="bg-navy text-white rounded-2xl p-6">
            <h3 className="font-display font-semibold">Planning Training for a Group?</h3>
            <p className="text-slate-300 text-sm mt-1.5 leading-relaxed">Workplaces and community groups can request tailored sessions.</p>
            <a href="/group-training" className="inline-block mt-4 bg-crimson text-white text-sm font-semibold px-5 py-2.5 rounded-full">Request Group Training</a>
          </div>
        </div>
        <div className="bg-white rounded-[24px] border border-sky/60 shadow-[0_20px_50px_rgba(16,29,50,.08)] p-7 sm:p-9">
          {status === "done" ? (
            <div className="text-center py-10 fade-up">
              <span className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center"><CheckCircle2 size={32} /></span>
              <h2 className="font-display text-2xl text-navy mt-4">Message Sent</h2>
              <p className="text-slate2 text-sm leading-relaxed mt-2 max-w-md mx-auto">Thank you, {form.name.split(" ")[0]}. Your message is with the ANEW team — we'll reply to <b className="text-ink">{form.email}</b> shortly.</p>
              <button onClick={() => { setStatus("idle"); setForm({ name: "", email: "", phone: "", subject: "", message: "" }); }} className="mt-6 border border-sky font-bold text-sm px-6 py-3 rounded-full hover:border-crimson hover:text-crimson">Send Another Message</button>
            </div>
          ) : (
            <>
              <h2 className="font-display text-2xl text-navy">Send a Message</h2>
              <p className="text-sm text-slate2 mt-1.5">Fields marked * are required. We never share your details.</p>
              <form onSubmit={submit} className="mt-6 grid sm:grid-cols-2 gap-4">
                <div><label className={labelCls}>Name *</label><input required value={form.name} onChange={e => set("name", e.target.value)} placeholder="Your full name" className={inputCls} /></div>
                <div><label className={labelCls}>Email *</label><input required type="email" value={form.email} onChange={e => set("email", e.target.value)} placeholder="you@example.com" className={inputCls} /></div>
                <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={e => set("phone", e.target.value)} placeholder="(Optional)" className={inputCls} /></div>
                <div><label className={labelCls}>Subject</label>
                  <select value={form.subject} onChange={e => set("subject", e.target.value)} className={inputCls}>
                    <option value="">General question</option><option>Class registration help</option><option>Group training</option><option>Rescheduling / cancellation</option><option>Other</option>
                  </select>
                </div>
                <div className="sm:col-span-2"><label className={labelCls}>Message *</label><textarea required rows={6} value={form.message} onChange={e => set("message", e.target.value)} placeholder="How can we help? Include your booking reference if this is about a class…" className={inputCls} /></div>
                {err && <p className="sm:col-span-2 text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
                <button disabled={status === "sending"} className="sm:col-span-2 bg-navy hover:bg-crimson disabled:opacity-50 text-white font-semibold py-3.5 rounded-full inline-flex items-center justify-center gap-2 transition">{status === "sending" ? "Sending…" : <><Send size={16} /> Send Message</>}</button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
