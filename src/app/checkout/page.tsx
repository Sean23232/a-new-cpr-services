"use client";
import { useCart } from "@/components/CartContext";
import { useEffect, useState } from "react";
import { money } from "@/lib/utils";
import { inputCls, labelCls } from "@/components/ui";
import { Lock, CheckCircle2, ShieldCheck, CreditCard } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function CheckoutPage() {
  const { items, clear } = useCart();
  const router = useRouter();
  const [taxRate, setTaxRate] = useState(0.0975);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", attendeeNames: "", billing: "", agree: false });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const [done, setDone] = useState<any[] | null>(null);
  useEffect(() => { fetch("/api/cms?entity=settings").then(r => r.json()).then(d => { const r = parseFloat(d.settings?.taxRate || "0.0975"); if (!isNaN(r)) setTaxRate(r); }).catch(() => {}); }, []);
  const subtotal = items.reduce((a, i) => a + i.priceCents * i.attendees, 0);
  const tax = Math.round(subtotal * taxRate);
  const set = (k: string, v: any) => setForm({ ...form, [k]: v });

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setErr("");
    if (!form.firstName.trim() || !form.lastName.trim()) return setErr("Please enter first and last name.");
    if (!form.email.includes("@")) return setErr("Please enter a valid email address.");
    if (!form.agree) return setErr("Please acknowledge the cancellation policy to continue.");
    if (items.length === 0) return setErr("Your cart is empty.");
    setLoading(true);
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentName: `${form.firstName} ${form.lastName}`, email: form.email, phone: form.phone, attendeeNames: form.attendeeNames, notes: form.billing ? `Billing note: ${form.billing}` : "", items: items.map(i => ({ sessionId: i.sessionId, attendees: i.attendees })) }) });
    const d = await res.json().catch(() => ({})); setLoading(false);
    if (!res.ok) return setErr(d.error || "Checkout failed. Please try again.");
    setDone(d.bookings); clear();
  }

  if (done) return (
    <div className="bg-mist min-h-screen">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <span className="w-20 h-20 mx-auto rounded-full bg-emerald-100 text-emerald-600 grid place-items-center fade-up"><CheckCircle2 size={40} /></span>
        <h1 className="font-display text-4xl text-navy mt-6">Registration Request Received</h1>
        <p className="text-slate2 text-lg mt-3 leading-relaxed">Thank you — your seat request is held as <b className="text-ink">pending confirmation</b>. Online payment is not yet configured, so <b className="text-ink">no payment was taken</b>. ANEW will follow up by email with your class location and next steps.</p>
        <div className="bg-white rounded-[22px] border border-sky/60 p-6 mt-8 text-left space-y-3">
          {done.map((b: any) => (
            <div key={b.id} className="flex flex-wrap justify-between gap-2 border-b border-sky/30 last:border-0 pb-3 last:pb-0">
              <div><p className="font-display font-semibold text-navy">{b.courseTitle}</p><p className="text-sm text-slate2">{b.date} · {b.time} · {b.attendees} attendee(s)</p></div>
              <div className="text-right"><p className="font-mono font-bold text-crimson text-sm">{b.ref}</p><p className="text-sm font-bold text-navy">{money(b.totalCents)}</p></div>
            </div>
          ))}
        </div>
        <p className="text-xs text-slate2 mt-4">Email delivery is not yet configured — keep these reference numbers safe. They also appear in your student account if you signed in.</p>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <Link href="/account/bookings" className="bg-navy text-white font-bold px-7 py-3.5 rounded-full">View My Bookings</Link>
          <Link href="/training" className="border border-sky bg-white font-bold px-7 py-3.5 rounded-full">Browse More Classes</Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-mist min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-display text-4xl text-navy flex items-center gap-3"><Lock className="text-crimson" size={30} /> Secure Checkout</h1>
        <div className="flex items-center gap-2 mt-4 text-sm font-medium">
          <span className="flex items-center gap-1.5 text-emerald-600"><CheckCircle2 size={16} /> Cart</span><span className="w-10 h-px bg-slate-300" />
          <span className="font-bold text-crimson">2 · Details</span><span className="w-10 h-px bg-slate-300" />
          <span className="text-slate2">3 · Confirmation</span>
        </div>
        {items.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-sky/60 text-center py-16 px-6 mt-8">
            <h2 className="font-display text-2xl text-navy">Your cart is empty</h2>
            <p className="text-slate2 mt-2">Add a class first, then return to checkout.</p>
            <Link href="/training" className="inline-block bg-crimson text-white font-bold px-7 py-3.5 rounded-full mt-6">Explore Training</Link>
          </div>
        ) : (
          <form onSubmit={submit} className="grid lg:grid-cols-[1fr_380px] gap-6 mt-8 items-start">
            <div className="space-y-5">
              <section className="bg-white rounded-[22px] border border-sky/50 p-7">
                <h2 className="font-display text-xl text-navy">Your Details</h2>
                <div className="grid sm:grid-cols-2 gap-4 mt-5">
                  <div><label className={labelCls}>First Name *</label><input value={form.firstName} onChange={e => set("firstName", e.target.value)} className={inputCls} placeholder="Jordan" /></div>
                  <div><label className={labelCls}>Last Name *</label><input value={form.lastName} onChange={e => set("lastName", e.target.value)} className={inputCls} placeholder="Smith" /></div>
                  <div><label className={labelCls}>Email *</label><input type="email" value={form.email} onChange={e => set("email", e.target.value)} className={inputCls} placeholder="you@example.com" /></div>
                  <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={e => set("phone", e.target.value)} className={inputCls} placeholder="(Optional)" /></div>
                  <div className="sm:col-span-2"><label className={labelCls}>Attendee Names (if booking for others)</label><input value={form.attendeeNames} onChange={e => set("attendeeNames", e.target.value)} className={inputCls} placeholder="One name per attendee, separated by commas" /></div>
                  <div className="sm:col-span-2"><label className={labelCls}>Billing Note (optional)</label><input value={form.billing} onChange={e => set("billing", e.target.value)} className={inputCls} placeholder="e.g. Invoice my organization" /></div>
                </div>
              </section>
              <section className="bg-white rounded-[22px] border border-sky/50 p-7">
                <h2 className="font-display text-xl text-navy flex items-center gap-2"><CreditCard size={20} className="text-crimson" /> Payment</h2>
                <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm leading-relaxed text-amber-900">
                  <p className="font-bold flex items-center gap-2"><ShieldCheck size={17} /> Registration-Request Mode — No Payment Taken</p>
                  <p className="mt-1.5">ANEW has not yet configured online payments. Submitting this form reserves your request as <b>pending confirmation</b>; the team will follow up with payment instructions and class details. We never collect or store raw card details — when enabled, payments are processed securely by Stripe.</p>
                </div>
                <label className="flex gap-3 mt-5 text-sm leading-relaxed cursor-pointer">
                  <input type="checkbox" checked={form.agree} onChange={e => set("agree", e.target.checked)} className="mt-1 w-4 h-4 accent-[#C92F3A]" />
                  <span>I understand this is a registration request pending confirmation, and I have reviewed the <Link href="/cancellation" className="text-crimson font-bold underline">Cancellation & Refund Policy</Link> and <Link href="/terms" className="text-crimson font-bold underline">Terms & Conditions</Link>.</span>
                </label>
              </section>
              {err && <p className="text-sm font-medium text-crimson bg-softred border border-red-100 rounded-xl px-4 py-3">{err}</p>}
            </div>
            <aside className="bg-navy text-white rounded-[22px] p-7 lg:sticky lg:top-24">
              <h3 className="font-display text-lg">Order Summary</h3>
              <div className="space-y-3 mt-5">
                {items.map((i, idx) => <div key={idx} className="flex justify-between gap-3 text-sm"><span className="text-slate-300 leading-snug">{i.title}<br /><span className="text-xs">{i.date} · {i.attendees} attendee(s)</span></span><span className="font-semibold shrink-0">{money(i.priceCents * i.attendees)}</span></div>)}
              </div>
              <div className="border-t border-white/15 mt-5 pt-4 space-y-2 text-sm text-slate-300">
                <p className="flex justify-between"><span>Subtotal</span><span className="text-white">{money(subtotal)}</span></p>
                <p className="flex justify-between"><span>Tax ({(taxRate * 100).toFixed(2)}%)</span><span className="text-white">{money(tax)}</span></p>
                <p className="flex justify-between text-base pt-2"><span className="font-bold text-white">Total due after confirmation</span><span className="font-display text-xl text-white">{money(subtotal + tax)}</span></p>
              </div>
              <button disabled={loading} className="w-full bg-crimson hover:bg-crimson-dark disabled:opacity-50 text-white font-semibold py-3.5 rounded-full mt-6 transition">{loading ? "Submitting…" : "Submit Registration Request"}</button>
              <Link href="/cart" className="block text-center text-sm text-slate-300 hover:text-white mt-3 underline underline-offset-4">Back to cart</Link>
            </aside>
          </form>
        )}
      </div>
    </div>
  );
}
