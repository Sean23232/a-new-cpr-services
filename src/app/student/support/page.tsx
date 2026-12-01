"use client";
import AccountShell, { useStudent } from "@/components/AccountShell";
import Link from "next/link";
import { Mail, CalendarDays, BookOpen, ArrowRight, LifeBuoy } from "lucide-react";

export default function Page() {
  const { user, loading } = useStudent();
  if (loading) return <div className="bg-mist min-h-screen grid place-items-center text-slate2 font-medium">Loading…</div>;
  if (!user) return null;
  const items = [
    { href: "/student/bookings", icon: CalendarDays, t: "Change a booking", d: "Request a cancellation or rescheduling from My Bookings — ANEW confirms every change personally." },
    { href: "/contact", icon: Mail, t: "Contact the training team", d: "Send a message with your booking reference and we'll reply by email." },
    { href: "/resources", icon: BookOpen, t: "Course materials", d: "Reference booklets and preparation articles in the resource library." },
  ];
  return (
    <AccountShell user={user}>
      <h1 className="font-display text-[32px] text-navy mb-1">Support</h1>
      <p className="text-slate2 mb-6 text-[14px]">Answers and direct help for your ANEW training.</p>
      <div className="grid sm:grid-cols-3 gap-4">
        {items.map(i => (
          <Link key={i.href} href={i.href} className="bg-white rounded-[22px] border border-sky/50 p-5 card-hover">
            <i.icon size={22} className="text-crimson" />
            <h3 className="font-display text-[18px] text-navy mt-3">{i.t}</h3>
            <p className="text-[12.5px] text-slate2 mt-1 leading-relaxed">{i.d}</p>
            <span className="inline-flex items-center gap-1 text-crimson font-semibold text-[12.5px] mt-2">Open <ArrowRight size={13} /></span>
          </Link>
        ))}
      </div>
      <div className="bg-navy text-white rounded-[22px] p-7 mt-5">
        <p className="flex items-center gap-2 text-sky text-[11px] font-bold uppercase tracking-[0.2em]"><LifeBuoy size={14} />Need a person?</p>
        <p className="font-display text-[23px] mt-2">We'd rather hear from you than have you guess.</p>
        <p className="text-slate-300 text-[13.5px] mt-1.5 max-w-lg">Email <b className="text-white">hello@anewcprservices.com</b> or use the contact form. Include your booking reference so we can find your registration quickly.</p>
        <Link href="/contact" className="inline-flex items-center gap-2 bg-crimson hover:bg-crimson-dark text-white font-semibold px-6 py-3 rounded-full text-sm mt-4 transition">Contact ANEW CPR Services <ArrowRight size={14} /></Link>
      </div>
    </AccountShell>
  );
}
