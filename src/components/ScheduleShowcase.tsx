"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, List, LayoutGrid, Clock, Users, ArrowRight } from "lucide-react";
import { money } from "@/lib/utils";

export type ScheduleSession = {
  id: string; courseId: string; courseTitle: string; slug: string; category: string;
  date: string; startTime: string; endTime: string; duration: string; priceCents: number;
  seatsTotal: number; seatsBooked: number; status: string; location: string;
};

const fmt = (d: string) => new Date(d + "T12:00:00");
function startOfWeek(date: Date) { const d = new Date(date); const day = (d.getDay() + 6) % 7; d.setDate(d.getDate() - day); d.setHours(0, 0, 0, 0); return d; }

export default function ScheduleShowcase({ sessions, heading, subheading, compact = false }: { sessions: ScheduleSession[]; heading?: string; subheading?: string; compact?: boolean }) {
  const [view, setView] = useState<"list" | "calendar">("list");
  const [cat, setCat] = useState("All");
  const [weekOffset, setWeekOffset] = useState(0);
  const categories = ["All", ...Array.from(new Set(sessions.map(s => s.category)))];
  const weekStart = useMemo(() => { const d = startOfWeek(new Date()); d.setDate(d.getDate() + weekOffset * 7); return d; }, [weekOffset]);
  const weekEnd = useMemo(() => { const d = new Date(weekStart); d.setDate(d.getDate() + 6); d.setHours(23, 59, 59); return d; }, [weekStart]);

  const filtered = sessions.filter(s => cat === "All" || s.category === cat);
  const inWeek = filtered.filter(s => { const d = fmt(s.date); return d >= weekStart && d <= weekEnd; });
  const listRows = view === "list" ? inWeek : filtered.filter(s => s.date >= new Date().toISOString().slice(0, 10));

  const days = Array.from({ length: 7 }).map((_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; });

  const cta = (s: ScheduleSession) => {
    const seats = s.seatsTotal - s.seatsBooked;
    if (s.status !== "open" || seats <= 0) return <span className="text-[12px] font-semibold text-lavender">Unavailable</span>;
    return <Link href={`/booking?course=${s.slug}&session=${s.id}`} className="inline-flex items-center gap-1.5 bg-crimson hover:bg-crimson-dark text-white text-[12.5px] font-semibold px-4 py-2 rounded-full transition">Book Now <ArrowRight size={13} /></Link>;
  };

  return (
    <div className="bg-navy rounded-[26px] p-6 sm:p-9 text-white shadow-[0_30px_70px_rgba(41,47,88,.22)] relative overflow-hidden">
      <div className="absolute -top-24 -right-16 w-72 h-72 rounded-full bg-sky/15 blur-3xl" />
      <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-crimson/20 blur-3xl" />
      <div className="relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-sky">Class Schedule</p>
            <h2 className="font-display text-3xl sm:text-[38px] leading-tight mt-2">{heading || "Upcoming Classes"}</h2>
            {subheading && <p className="text-slate-300/90 text-sm mt-2 max-w-xl">{subheading}</p>}
          </div>
          <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-full p-1">
            <button onClick={() => setView("list")} aria-label="List view" className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition ${view === "list" ? "bg-white text-navy" : "text-slate-200"}`}><List size={14} />List</button>
            <button onClick={() => setView("calendar")} aria-label="Calendar view" className={`px-3.5 py-2 rounded-full text-[12.5px] font-semibold inline-flex items-center gap-1.5 transition ${view === "calendar" ? "bg-white text-navy" : "text-slate-200"}`}><LayoutGrid size={14} />Calendar</button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-6">
          <div className="flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-1.5 py-1.5">
            <button onClick={() => setWeekOffset(weekOffset - 1)} aria-label="Previous week" className="w-8 h-8 rounded-full hover:bg-white/15 grid place-items-center"><ChevronLeft size={16} /></button>
            <span className="text-[12.5px] font-semibold px-2 whitespace-nowrap">
              {weekStart.toLocaleDateString("en-US", { month: "short", day: "numeric" })} – {weekEnd.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
            </span>
            <button onClick={() => setWeekOffset(weekOffset + 1)} aria-label="Next week" className="w-8 h-8 rounded-full hover:bg-white/15 grid place-items-center"><ChevronRight size={16} /></button>
            {weekOffset !== 0 && <button onClick={() => setWeekOffset(0)} className="text-[11.5px] font-semibold text-sky hover:text-white px-2">Today</button>}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map(c => <button key={c} onClick={() => setCat(c)} className={`px-3.5 py-2 rounded-full text-[12px] font-semibold transition border ${cat === c ? "bg-sky text-navy border-sky" : "border-white/20 text-slate-200 hover:border-sky"}`}>{c}</button>)}
          </div>
        </div>

        {view === "list" ? (
          <div className="mt-6 space-y-2.5">
            {listRows.length === 0 && (
              <div className="bg-white/[0.06] border border-white/10 rounded-2xl p-8 text-center">
                <CalendarDays className="mx-auto text-sky" size={28} />
                <p className="font-display text-xl mt-3">No classes scheduled this week</p>
                <p className="text-sm text-slate-300 mt-1">Try another week, switch categories, or request a group session for your team.</p>
                <div className="flex flex-wrap justify-center gap-2 mt-4">
                  {[1, 2, 3, 4].map(w => <button key={w} onClick={() => setWeekOffset(w)} className="text-[12px] font-semibold border border-white/25 px-3.5 py-1.5 rounded-full hover:bg-white/10">+{w} week{w > 1 ? "s" : ""}</button>)}
                </div>
              </div>
            )}
            {listRows.map(s => {
              const date = fmt(s.date); const seats = s.seatsTotal - s.seatsBooked;
              return (
                <div key={s.id} className="bg-white/[0.07] hover:bg-white/[0.11] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center gap-4 transition">
                  <div className="bg-sky text-navy rounded-xl w-[62px] py-2 text-center shrink-0">
                    <p className="text-[10px] font-bold uppercase tracking-wide">{date.toLocaleDateString("en-US", { month: "short" })}</p>
                    <p className="font-display text-2xl leading-none">{date.getDate()}</p>
                    <p className="text-[10px] font-semibold">{date.toLocaleDateString("en-US", { weekday: "short" })}</p>
                  </div>
                  <div className="flex-1 min-w-[190px]">
                    <Link href={`/training/${s.slug}`} className="font-display text-lg leading-snug hover:text-sky transition">{s.courseTitle}</Link>
                    <p className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-slate-300 mt-1">
                      <span className="inline-flex items-center gap-1"><Clock size={12} className="text-sky" />{s.startTime} – {s.endTime}</span>
                      <span>{s.duration}</span>
                      <span className="inline-flex items-center gap-1"><Users size={12} className="text-sky" />{seats > 0 ? `${seats} seats left` : "Full"}</span>
                    </p>
                  </div>
                  <p className="font-display text-xl shrink-0">{money(s.priceCents)}</p>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${s.status === "open" && seats > 0 ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10 text-slate-300"}`}>{s.status === "cancelled" ? "Cancelled" : seats > 0 ? "Open" : "Full"}</span>
                  {cta(s)}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-7 gap-2">
            {days.map(d => {
              const key = d.toISOString().slice(0, 10);
              const daySessions = filtered.filter(s => s.date === key);
              const isToday = key === new Date().toISOString().slice(0, 10);
              return (
                <div key={key} className={`rounded-2xl border p-2.5 min-h-[128px] ${isToday ? "border-crimson/60 bg-crimson/10" : "border-white/10 bg-white/[0.05]"}`}>
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-sky">{d.toLocaleDateString("en-US", { weekday: "short" })}</p>
                  <p className="font-display text-lg leading-none mt-0.5">{d.getDate()}</p>
                  <div className="mt-2 space-y-1.5">
                    {daySessions.length === 0 && <p className="text-[10.5px] text-slate-400">—</p>}
                    {daySessions.map(s => (
                      <Link key={s.id} href={`/booking?course=${s.slug}&session=${s.id}`} className="block bg-white/12 hover:bg-white/25 rounded-lg px-2 py-1.5 transition">
                        <p className="text-[10.5px] font-semibold leading-tight truncate" title={s.courseTitle}>{s.courseTitle}</p>
                        <p className="text-[10px] text-slate-300">{s.startTime}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 mt-6 pt-5 border-t border-white/10">
          <p className="text-[12px] text-slate-300">Times shown in Central Time · Locations confirmed at registration</p>
          <div className="flex gap-2">
            <Link href="/class-schedule" className="border border-white/25 hover:bg-white/10 text-[12.5px] font-semibold px-4 py-2 rounded-full transition">Full Schedule</Link>
            <Link href="/booking" className="bg-sky hover:bg-white text-navy text-[12.5px] font-semibold px-4 py-2 rounded-full transition">Book a Class</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
