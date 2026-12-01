"use client";
import AccountShell, { useStudent } from "@/components/AccountShell";
import BookingsList from "@/components/BookingsList";
import Link from "next/link";
import { CalendarDays, GraduationCap, ArrowRight, BookOpen, LifeBuoy } from "lucide-react";

export default function Page() {
  const { user, loading } = useStudent();
  if (loading) return <div className="bg-mist min-h-screen grid place-items-center text-slate2 font-medium">Loading your portal…</div>;
  if (!user) return null;
  return (
    <AccountShell user={user}>
      <div className="bg-navy text-white rounded-[24px] p-8 relative overflow-hidden">
        <span className="petal-mark w-48 h-48 bg-crimson/25 -right-8 -top-10" />
        <span className="petal-mark w-40 h-40 bg-sky/20 -left-6 -bottom-12 rotate-45" />
        <div className="relative">
          <img src="/brand/anew-mark.png" alt="ANEW CPR Services" className="w-14 h-14 object-contain rounded-xl bg-white/95 p-1" />
          <p className="text-[10.5px] font-bold tracking-[0.22em] uppercase text-sky mt-3">Student Portal</p>
          <h1 className="font-display text-[32px] mt-1">Welcome, {user.name.split(" ")[0]}</h1>
          <p className="text-slate-300 mt-1.5 max-w-lg text-[14px]">Your classes, registration status, and course materials — all in one place.</p>
        </div>
      </div>
      <div className="grid sm:grid-cols-3 gap-4 mt-5">
        {[
          { href: "/training", icon: GraduationCap, t: "Book a Class", d: "Browse upcoming sessions" },
          { href: "/student/bookings", icon: CalendarDays, t: "My Bookings", d: "Dates & status" },
          { href: "/student/support", icon: LifeBuoy, t: "Support", d: "Questions & changes" },
        ].map(x => (
          <Link key={x.href} href={x.href} className="bg-white rounded-[22px] border border-sky/50 p-5 card-hover">
            <span className="w-10 h-10 rounded-xl bg-sky-soft text-navy grid place-items-center"><x.icon size={19} /></span>
            <h3 className="font-display text-[18px] text-navy mt-3">{x.t}</h3>
            <p className="text-[12.5px] text-slate2 mt-0.5">{x.d}</p>
            <span className="inline-flex items-center gap-1 text-crimson font-semibold text-[12.5px] mt-2">Open <ArrowRight size={13} /></span>
          </Link>
        ))}
      </div>
      <div className="bg-sky-soft/70 border border-sky/60 rounded-2xl px-5 py-4 mt-5 flex flex-wrap gap-3 items-center justify-between">
        <p className="text-[13px] text-navy flex items-center gap-2"><BookOpen size={16} className="text-crimson" />Course booklets and reference materials are available in the resource library.</p>
        <Link href="/resources#booklets" className="text-[12.5px] font-semibold text-crimson">View materials →</Link>
      </div>
      <h2 className="font-display text-[26px] text-navy mt-8 mb-4">Your Bookings</h2>
      <BookingsList />
    </AccountShell>
  );
}
