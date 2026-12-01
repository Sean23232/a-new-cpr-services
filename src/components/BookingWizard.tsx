"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, CalendarDays, Clock, Users, UserRound, ShieldCheck, CheckCircle2, ShoppingCart, ArrowRight } from "lucide-react";
import { money } from "@/lib/utils";
import { inputCls, labelCls } from "./ui";

type Course = { id: string; slug: string; title: string; category: string; shortDesc: string; image: string; duration: string; format: string; priceCents: number };
type Session = { id: string; courseId: string; date: string; startTime: string; endTime: string; seatsTotal: number; seatsBooked: number; status: string; location: string };

const STEPS = ["Course", "Date", "Time", "Attendees", "Details", "Review", "Payment", "Confirmed"];

export default function BookingWizard({ courses, sessions, initialCourse, initialSession }: { courses: Course[]; sessions: Session[]; initialCourse?: string; initialSession?: string }) {
  const router = useRouter();
  const initCourse = courses.find(c => c.slug === initialCourse) || null;
  const initSession = sessions.find(s => s.id === initialSession && (!initCourse || s.courseId === initCourse.id)) || null;
  const [step, setStep] = useState(initSession ? 3 : initCourse ? 1 : 0);
  const [course, setCourse] = useState<Course | null>(initCourse);
  const [monthOffset, setMonthOffset] = useState(0);
  const [date, setDate] = useState<string | null>(initSession?.date || null);
  const [session, setSession] = useState<Session | null>(initSession);
  const [attendees, setAttendees] = useState(1);
  const [attendeeList, setAttendeeList] = useState<string[]>([""]);
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", notes: "", agree: false });
  const [err, setErr] = useState(""); const [loading, setLoading] = useState(false);
  const [confirmed, setConfirmed] = useState<any>(null);

  const courseSessions = useMemo(() => sessions.filter(s => course && s.courseId === course.id && s.status === "open" && s.date >= new Date().toISOString().slice(0, 10)), [sessions, course]);
  const seatsLeft = session ? session.seatsTotal - session.seatsBooked : 0;
  const subtotal = (course?.priceCents || 0) * attendees;
  const tax = Math.round(subtotal * 0.0975);
  const sessionsByDate = useMemo(() => { const m: Record<string, Session[]> = {}; for (const s of courseSessions) { (m[s.date] ||= []).push(s); } return m; }, [courseSessions]);
  const monthBase = useMemo(() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + monthOffset); return d; }, [monthOffset]);
  const gridDays = useMemo(() => {
    const first = new Date(monthBase); const start = (first.getDay() + 6) % 7; const daysInMonth = new Date(monthBase.getFullYear(), monthBase.getMonth() + 1, 0).getDate();
    const cells: (string | null)[] = Array.from({ length: start }).map(() => null);
    for (let i = 1; i <= daysInMonth; i++) { const d = new Date(monthBase.getFullYear(), monthBase.getMonth(), i); cells.push(d.toISOString().slice(0, 10)); }
    return cells;
  }, [monthBase]);

  function go(next: number) {
    setErr("");
    if (next > step) {
      if (step === 0 && !course) return setErr("Select a training program to continue.");
      if (step === 1 && !date) return setErr("Choose a class date to continue.");
      if (step === 2 && !session) return setErr("Choose a class time to continue.");
      if (step === 4) {
        if (!form.firstName.trim() || !form.lastName.trim()) return setErr("Enter the student's first and last name.");
        if (!form.email.includes("@")) return setErr("Enter a valid email address for the confirmation.");
      }
    }
    setStep(Math.max(0, Math.min(7, next)));
    window.scrollTo({ top: 220, behavior: "smooth" });
  }
  function pickSession(s: Session) { setSession(s); setAttendees(a => Math.min(Math.max(1, a), s.seatsTotal - s.seatsBooked)); go(3); }
  function setAtt(n: number) { const v = Math.max(1, Math.min(seatsLeft || 1, n)); setAttendees(v); setAttendeeList(prev => { const arr = [...prev]; while (arr.length < v) arr.push(""); return arr.slice(0, v); }); }

  async function submit() {
    if (!form.agree) return setErr("Please acknowledge the cancellation policy to continue.");
    setErr(""); setLoading(true);
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ studentName: `${form.firstName} ${form.lastName}`, email: form.email, phone: form.phone, attendeeNames: attendeeList.filter(Boolean).join(", "), notes: form.notes, items: [{ sessionId: session!.id, attendees }] }) });
    const data = await res.json().catch(() => ({})); setLoading(false);
    if (!res.ok) return setErr(data.error || "We could not hold those seats. Please choose another date.");
    setConfirmed(data.bookings[0]); setStep(7); window.scrollTo({ top: 160, behavior: "smooth" });
  }
  function addToCart() {
    if (!course || !session) return setErr("Select a course, date, and time first.");
    const raw = localStorage.getItem("anew_cart") || "[]";
    let items: any[] = []; try { items = JSON.parse(raw); } catch {}
    if (items.some(i => i.sessionId === session.id)) { setErr("That class is already in your cart."); return; }
    items.push({ courseId: course.id, slug: course.slug, title: course.title, sessionId: session.id, date: session.date, time: session.startTime, priceCents: course.priceCents, attendees, image: course.image });
    localStorage.setItem("anew_cart", JSON.stringify(items));
    router.push("/cart");
  }

  const canNext = [!!course, !!date, !!session, attendees > 0][step] ?? true;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Stepper */}
      <ol className="flex items-center gap-1 sm:gap-2 overflow-x-auto no-scrollbar pb-2">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button onClick={() => i < step && setStep(i)} disabled={i > step} className={`flex items-center gap-2 rounded-full px-2.5 sm:px-3 py-1.5 text-[12px] font-semibold transition ${i === step ? "bg-navy text-white" : i < step ? "bg-sky-soft text-navy" : "bg-white text-lavender border border-sky/50"}`}>
              <span className={`w-5 h-5 rounded-full grid place-items-center text-[10px] ${i === step ? "bg-crimson text-white" : i < step ? "bg-navy text-white" : "bg-mist"}`}>{i < step ? <Check size={11} /> : i + 1}</span>
              <span className="hidden sm:inline">{label}</span>
            </button>
            {i < STEPS.length - 1 && <span className={`w-3 sm:w-6 h-px ${i < step ? "bg-navy" : "bg-sky"}`} />}
          </li>
        ))}
      </ol>

      <div className="grid lg:grid-cols-[1fr_340px] gap-6 mt-6 items-start">
        <div className="bg-white rounded-[24px] border border-sky/50 shadow-[0_20px_50px_rgba(41,47,88,.07)] p-6 sm:p-8 min-h-[360px]">
          {step === 0 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Select your training program</h2>
              <p className="text-sm text-slate2 mt-2">Choose the course you would like to register for. You can change your selection at any time.</p>
              <div className="grid sm:grid-cols-2 gap-3 mt-6">
                {courses.map(c => (
                  <button key={c.id} onClick={() => { setCourse(c); setSession(null); setDate(null); setStep(1); }} className={`text-left rounded-2xl border p-4 transition card-hover ${course?.id === c.id ? "border-crimson bg-softred/60" : "border-sky/60 hover:border-navy/40"}`}>
                    <div className="flex gap-3">
                      <img src={c.image} alt="" className="w-16 h-16 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-lavender">{c.category}</p>
                        <p className="font-display text-[17px] leading-snug text-navy mt-0.5">{c.title}</p>
                        <p className="text-[12px] text-slate2 mt-1">{c.duration} · {c.format}</p>
                      </div>
                    </div>
                    <p className="font-display text-lg text-navy mt-3">{money(c.priceCents)}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Choose a class date</h2>
              <p className="text-sm text-slate2 mt-2">{course?.title} · select an available date. Dates shown in Central Time.</p>
              <div className="flex items-center justify-between mt-5">
                <button onClick={() => setMonthOffset(monthOffset - 1)} className="w-9 h-9 rounded-full border border-sky grid place-items-center hover:bg-mist" aria-label="Previous month"><ChevronLeft size={16} /></button>
                <p className="font-display text-xl text-navy">{monthBase.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</p>
                <button onClick={() => setMonthOffset(monthOffset + 1)} className="w-9 h-9 rounded-full border border-sky grid place-items-center hover:bg-mist" aria-label="Next month"><ChevronRight size={16} /></button>
              </div>
              <div className="grid grid-cols-7 gap-1.5 mt-4 text-center">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => <p key={i} className="text-[11px] font-bold uppercase text-lavender py-1">{d}</p>)}
                {gridDays.map((d, i) => {
                  if (!d) return <span key={i} />;
                  const available = sessionsByDate[d] || [];
                  const past = d < new Date().toISOString().slice(0, 10);
                  const active = date === d;
                  return (
                    <button key={d} disabled={past || available.length === 0} onClick={() => { setDate(d); setSession(null); }} className={`aspect-square rounded-xl text-sm font-semibold transition relative grid place-items-center ${active ? "bg-navy text-white" : available.length && !past ? "bg-sky-soft text-navy hover:bg-sky" : "text-slate-300"}`}>
                      {parseInt(d.slice(-2))}
                      {available.length > 0 && !past && <span className={`absolute bottom-1.5 w-1.5 h-1.5 rounded-full ${active ? "bg-crimson" : "bg-crimson"}`} />}
                    </button>
                  );
                })}
              </div>
              <p className="text-xs text-slate2 mt-4 flex items-center gap-1.5"><CalendarDays size={13} className="text-crimson" />{Object.keys(sessionsByDate).length} dates with open registration.</p>
            </div>
          )}

          {step === 2 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Select a class time</h2>
              <p className="text-sm text-slate2 mt-2">{date && new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })}</p>
              <div className="space-y-3 mt-5">
                {(sessionsByDate[date || ""] || []).map(s => {
                  const left = s.seatsTotal - s.seatsBooked;
                  return (
                    <button key={s.id} onClick={() => pickSession(s)} className={`w-full text-left rounded-2xl border p-4 transition ${session?.id === s.id ? "border-crimson bg-softred/60" : "border-sky/60 hover:border-navy/40"}`}>
                      <div className="flex flex-wrap justify-between gap-2">
                        <p className="font-semibold text-navy flex items-center gap-2"><Clock size={15} className="text-crimson" />{s.startTime} – {s.endTime}</p>
                        <p className={`text-sm font-bold ${left <= 3 ? "text-crimson" : "text-emerald-600"}`}>{left} seat{left !== 1 ? "s" : ""} left</p>
                      </div>
                      <p className="text-[12.5px] text-slate2 mt-1">{s.location}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">How many attendees?</h2>
              <p className="text-sm text-slate2 mt-2">Registering for a team? Choose the total number of seats — you can add attendee names in the next step.</p>
              <div className="flex items-center gap-4 mt-7">
                <button onClick={() => setAtt(attendees - 1)} aria-label="Fewer attendees" className="w-12 h-12 rounded-full border border-sky text-2xl font-semibold hover:border-crimson">−</button>
                <span className="font-display text-5xl text-navy w-16 text-center">{attendees}</span>
                <button onClick={() => setAtt(attendees + 1)} aria-label="More attendees" className="w-12 h-12 rounded-full border border-sky text-2xl font-semibold hover:border-crimson">+</button>
                <span className="text-sm text-slate2 ml-2">max {seatsLeft} for this session</span>
              </div>
              <div className="mt-7 space-y-2.5">
                {attendeeList.map((a, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-full bg-sky-soft text-navy grid place-items-center text-xs font-bold shrink-0">{i + 1}</span>
                    <input value={a} onChange={e => { const arr = [...attendeeList]; arr[i] = e.target.value; setAttendeeList(arr); }} placeholder={`Attendee ${i + 1} full name${i === 0 ? " (lead student)" : ""}`} className={inputCls} />
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Student details</h2>
              <p className="text-sm text-slate2 mt-2">We use these details to hold your seats and send class information.</p>
              <div className="grid sm:grid-cols-2 gap-4 mt-6">
                <div><label className={labelCls}>First name *</label><input value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls}>Last name *</label><input value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls}>Email *</label><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className={inputCls} /></div>
                <div><label className={labelCls}>Phone</label><input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className={inputCls} /></div>
                <div className="sm:col-span-2"><label className={labelCls}>Anything we should know?</label><textarea rows={3} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Accessibility needs, employer billing, questions…" className={inputCls} /></div>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Review your registration</h2>
              <div className="mt-5 grid sm:grid-cols-2 gap-4">
                {[["Course", course?.title], ["Date", date && new Date(date + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })], ["Time", session && `${session.startTime} – ${session.endTime}`], ["Attendees", `${attendees} seat${attendees > 1 ? "s" : ""}`], ["Student", `${form.firstName} ${form.lastName}`], ["Email", form.email]].map(([k, v]) => (
                  <div key={k as string} className="bg-mist rounded-xl px-4 py-3"><p className="text-[10px] uppercase tracking-wider font-bold text-lavender">{k}</p><p className="font-semibold text-navy text-sm mt-0.5">{v || "—"}</p></div>
                ))}
              </div>
              {attendeeList.filter(Boolean).length > 0 && <p className="text-sm text-slate2 mt-4"><b className="text-ink">Attendees:</b> {attendeeList.filter(Boolean).join(", ")}</p>}
              {form.notes && <p className="text-sm text-slate2 mt-2"><b className="text-ink">Notes:</b> {form.notes}</p>}
            </div>
          )}

          {step === 6 && (
            <div className="fade-up">
              <h2 className="font-display text-3xl text-navy">Payment & registration</h2>
              <div className="mt-4 bg-sky-soft border border-sky/70 rounded-2xl p-5 text-sm leading-relaxed text-navy">
                <p className="font-semibold flex items-center gap-2"><ShieldCheck size={17} className="text-crimson" />Registration-request mode — no payment is taken online</p>
                <p className="mt-2 text-slate2">ANEW has not yet configured online card payments. Submitting this booking holds your seats as <b className="text-ink">pending confirmation</b>; the team will follow up with payment and class details. Card details are never collected or stored here — Stripe will process payments securely once configured by ANEW.</p>
              </div>
              <label className="flex gap-3 mt-5 text-sm leading-relaxed cursor-pointer">
                <input type="checkbox" checked={form.agree} onChange={e => setForm({ ...form, agree: e.target.checked })} className="mt-1 w-4 h-4 accent-[#E65B91]" />
                <span>I understand this is a registration request pending confirmation, and I have reviewed the <Link href="/cancellation" className="text-crimson font-semibold underline">Cancellation Policy</Link> and <Link href="/terms" className="text-crimson font-semibold underline">Terms & Conditions</Link>.</span>
              </label>
              <div className="flex flex-wrap gap-2 mt-6">
                <button onClick={submit} disabled={loading} className="bg-navy hover:bg-deep disabled:opacity-50 text-white font-semibold px-7 py-3.5 rounded-full transition">{loading ? "Reserving seats…" : "Submit Registration Request"}</button>
                <button onClick={addToCart} className="border border-sky text-navy hover:border-crimson hover:text-crimson font-semibold px-6 py-3.5 rounded-full transition inline-flex items-center gap-2"><ShoppingCart size={16} /> Add to Cart Instead</button>
              </div>
            </div>
          )}

          {step === 7 && confirmed && (
            <div className="text-center py-6 fade-up">
              <span className="w-20 h-20 mx-auto rounded-full bg-emerald-50 text-emerald-600 grid place-items-center"><CheckCircle2 size={40} /></span>
              <h2 className="font-display text-3xl text-navy mt-5">Registration request received</h2>
              <p className="text-sm text-slate2 mt-2 max-w-md mx-auto">Thank you, {form.firstName}. Your seats are held as <b className="text-ink">pending confirmation</b>. Keep your reference number — the ANEW team will follow up by email.</p>
              <div className="bg-mist rounded-2xl p-5 mt-6 text-left max-w-md mx-auto">
                <p className="text-[11px] uppercase tracking-wider font-bold text-lavender">Booking reference</p>
                <p className="font-mono font-bold text-crimson text-xl mt-1">{confirmed.ref}</p>
                <p className="text-sm font-semibold text-navy mt-3">{course?.title}</p>
                <p className="text-sm text-slate2">{date} · {session?.startTime}–{session?.endTime} · {attendees} attendee(s)</p>
                <p className="text-sm text-slate2">Payment: pending · no charge taken online</p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 mt-6">
                <Link href="/student/bookings" className="bg-navy text-white font-semibold px-6 py-3 rounded-full text-sm">View My Bookings</Link>
                <button onClick={() => { setStep(0); setConfirmed(null); setCourse(null); setSession(null); setDate(null); setAttendees(1); setForm({ firstName: "", lastName: "", email: "", phone: "", notes: "", agree: false }); }} className="border border-sky text-navy font-semibold px-6 py-3 rounded-full text-sm">Book Another Class</button>
              </div>
            </div>
          )}

          {err && <p className="mt-5 text-sm font-medium text-crimson bg-softred border border-crimson/20 rounded-xl px-4 py-3">{err}</p>}

          {step < 7 && (
            <div className="flex justify-between items-center mt-8 pt-5 border-t border-sky/40">
              <button onClick={() => go(step - 1)} disabled={step === 0} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate2 hover:text-navy disabled:opacity-40"><ChevronLeft size={15} /> Back</button>
              {step < 6 && <button onClick={() => go(step + 1)} disabled={!canNext} className="inline-flex items-center gap-1.5 bg-navy hover:bg-deep disabled:opacity-40 text-white text-sm font-semibold px-6 py-3 rounded-full transition">Continue <ChevronRight size={15} /></button>}
            </div>
          )}
        </div>

        {/* Summary */}
        <aside className="bg-navy text-white rounded-[24px] p-6 lg:sticky lg:top-28">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase text-sky">Your Registration</p>
          {course ? (
            <>
              <img src={course.image} alt="" className="w-full h-32 object-cover rounded-xl mt-4" />
              <p className="font-display text-xl leading-snug mt-3">{course.title}</p>
              <div className="space-y-1.5 text-[13px] text-slate-300 mt-3">
                <p className="flex items-center gap-2"><CalendarDays size={13} className="text-sky" />{date ? new Date(date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Date not selected"}</p>
                <p className="flex items-center gap-2"><Clock size={13} className="text-sky" />{session ? `${session.startTime} – ${session.endTime}` : "Time not selected"}</p>
                <p className="flex items-center gap-2"><Users size={13} className="text-sky" />{attendees} attendee{attendees > 1 ? "s" : ""}</p>
                <p className="flex items-center gap-2"><UserRound size={13} className="text-sky" />{seatsLeft} seats available</p>
              </div>
              <div className="border-t border-white/15 mt-4 pt-4 space-y-2 text-sm">
                <p className="flex justify-between"><span className="text-slate-300">Tuition × {attendees}</span><span>{money(subtotal)}</span></p>
                <p className="flex justify-between"><span className="text-slate-300">Estimated tax</span><span>{money(tax)}</span></p>
                <p className="flex justify-between font-display text-xl pt-2"><span>Total</span><span>{money(subtotal + tax)}</span></p>
              </div>
            </>
          ) : (
            <div className="mt-5 text-sm text-slate-300 leading-relaxed">
              <p>Select a course to see pricing, available dates, and your total here.</p>
              <div className="mt-4 space-y-2">
                {courses.slice(0, 3).map(c => <button key={c.id} onClick={() => { setCourse(c); setStep(1); }} className="w-full text-left bg-white/10 hover:bg-white/20 rounded-xl px-3.5 py-2.5 text-[12.5px] transition">{c.title}<span className="block text-[11px] text-slate-300">{money(c.priceCents)}</span></button>)}
              </div>
            </div>
          )}
          <p className="mt-5 text-[11px] text-slate-400 leading-relaxed flex gap-1.5"><ShieldCheck size={13} className="shrink-0 text-sky" />No card details are collected. Registration is confirmed personally by ANEW CPR Services.</p>
          <Link href="/class-schedule" className="mt-4 inline-flex items-center gap-1 text-[12px] font-semibold text-sky hover:text-white">Browse full class schedule <ArrowRight size={12} /></Link>
        </aside>
      </div>
    </div>
  );
}
