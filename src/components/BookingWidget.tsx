"use client";
import { useState } from "react";
import { useCart } from "./CartContext";
import { money } from "@/lib/utils";
import { CalendarDays, Clock, Users, ShoppingCart, CheckCircle2, ShieldAlert } from "lucide-react";
import { useRouter } from "next/navigation";

export default function BookingWidget({ course, sessions }: { course: any; sessions: any[] }) {
  const { add } = useCart();
  const router = useRouter();
  const [sessionId, setSessionId] = useState(sessions[0]?.id || "");
  const [attendees, setAttendees] = useState(1);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [phone, setPhone] = useState("");
  const [msg, setMsg] = useState(""); const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState<any>(null);
  const session = sessions.find(s => s.id === sessionId);
  const seatsLeft = session ? session.seatsTotal - session.seatsBooked : 0;

  function addToCart() {
    if (!session) { setErr("Please select an available class date first."); return; }
    if (attendees > seatsLeft) { setErr(`Only ${seatsLeft} seat(s) remain in this session.`); return; }
    add({ courseId: course.id, slug: course.slug, title: course.title, sessionId: session.id, date: session.date, time: session.startTime, priceCents: course.priceCents, attendees, image: course.image });
    setMsg("Added to cart! Review your cart or continue to checkout when ready.");
    setTimeout(() => router.push("/cart"), 600);
  }
  async function bookNow() {
    setErr("");
    if (!session) return setErr("Please select a class date.");
    if (!name.trim()) return setErr("Please enter the student's full name.");
    if (!email.includes("@")) return setErr("Please enter a valid email address.");
    if (attendees > seatsLeft) return setErr(`Only ${seatsLeft} seat(s) remain.`);
    setLoading(true);
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentName: name, email, phone, items: [{ sessionId: session.id, attendees }] }) });
    const data = await res.json(); setLoading(false);
    if (!res.ok) return setErr(data.error || "Booking failed. Please try again.");
    setConfirmed(data.bookings[0]);
  }
  if (confirmed) return (
    <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 fade-up">
      <CheckCircle2 className="text-emerald-600" size={36} />
      <h3 className="font-display text-xl text-navy mt-3">Registration Request Received</h3>
      <p className="text-sm text-slate-600 mt-2 leading-relaxed">Your booking reference is <b className="text-navy">{confirmed.ref}</b>. This registration is <b>pending confirmation</b> — online payment is not yet configured, so no payment was taken. ANEW will follow up by email with location and next steps. Track it any time in your student account.</p>
      <div className="flex gap-2 mt-4 flex-wrap">
        <button onClick={() => router.push("/account/bookings")} className="bg-navy text-white text-sm font-bold px-5 py-2.5 rounded-full">View My Bookings</button>
        <button onClick={() => setConfirmed(null)} className="border border-sky text-sm font-bold px-5 py-2.5 rounded-full">Book Another Seat</button>
      </div>
    </div>
  );
  return (
    <div id="book" className="bg-white rounded-[24px] border border-sky/60 shadow-[0_24px_60px_rgba(41,47,88,.12)] p-6 sm:p-7 sticky top-28">
      <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-crimson">Book This Class</p>
      <p className="font-display text-3xl text-navy mt-2">{money(course.priceCents)} <span className="text-sm font-semibold text-slate2">/ person</span></p>
      {course.isSample && <p className="mt-2 flex gap-1.5 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2"><ShieldAlert size={14} className="shrink-0 mt-0.5" />Sample listing — final tuition & curriculum confirmed by ANEW at registration.</p>}
      <div className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate2 mb-1.5"><CalendarDays size={13} className="inline mr-1 -mt-0.5" />Select class date & time</label>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {sessions.length === 0 && <p className="text-sm text-slate2 bg-mist rounded-xl px-4 py-3">No sessions scheduled yet — join the waitlist via the Contact page and we'll notify you.</p>}
            {sessions.map(s => {
              const left = s.seatsTotal - s.seatsBooked; const full = left <= 0; const active = s.id === sessionId;
              return (
                <button key={s.id} disabled={full} onClick={() => setSessionId(s.id)} className={`w-full text-left rounded-xl border px-4 py-3 transition ${active ? "border-crimson bg-softred" : "border-sky/60 hover:border-navy/50"} ${full ? "opacity-50 cursor-not-allowed" : ""}`}>
                  <span className="flex justify-between font-bold text-sm text-navy"><span>{new Date(s.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</span><span className={full ? "text-crimson" : left <= 3 ? "text-amber-600" : "text-emerald-600"}>{full ? "Full" : `${left} seats left`}</span></span>
                  <span className="text-xs text-slate2 mt-0.5 flex items-center gap-1"><Clock size={12} />{s.startTime} – {s.endTime} · {s.location}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-slate2 mb-1.5"><Users size={13} className="inline mr-1 -mt-0.5" />Attendees</label>
          <div className="flex items-center gap-3">
            <button onClick={() => setAttendees(Math.max(1, attendees - 1))} className="w-10 h-10 rounded-full border border-sky font-semibold text-lg hover:border-crimson text-navy">−</button>
            <span className="font-display text-xl w-8 text-center">{attendees}</span>
            <button onClick={() => setAttendees(Math.min(seatsLeft || 1, attendees + 1))} className="w-10 h-10 rounded-full border border-sky font-semibold text-lg hover:border-crimson text-navy">+</button>
            <span className="text-sm text-slate2 ml-1">Total <b className="text-navy">{money(course.priceCents * attendees)}</b> <span className="text-xs">(+ tax at checkout)</span></span>
          </div>
        </div>
        <div className="grid sm:grid-cols-2 gap-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Student full name *" className="rounded-xl border border-sky/70 px-4 py-3 text-sm w-full bg-white" />
          <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="Phone (optional)" className="rounded-xl border border-sky/70 px-4 py-3 text-sm w-full bg-white" />
          <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email for confirmation *" className="sm:col-span-2 rounded-xl border border-sky/60 px-4 py-3 text-sm w-full" />
        </div>
        {err && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
        {msg && <p className="text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3">{msg}</p>}
        <button onClick={bookNow} disabled={loading || !session} className="w-full bg-navy hover:bg-crimson disabled:opacity-50 text-white font-semibold py-3.5 rounded-full transition shadow">{loading ? "Submitting…" : "Book Now — Request Registration"}</button>
        <button onClick={addToCart} disabled={!session} className="w-full border border-sky hover:border-navy text-navy disabled:opacity-50 font-semibold py-3.5 rounded-full transition inline-flex items-center justify-center gap-2"><ShoppingCart size={17} /> Add to Cart</button>
        <p className="text-[12px] text-slate2 leading-relaxed text-center">No payment is taken online yet. Your seat request is held as <b>pending confirmation</b> and ANEW follows up personally. Card payments will be processed securely via Stripe once configured.</p>
      </div>
    </div>
  );
}
