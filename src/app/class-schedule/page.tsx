import { getSchedule, getCoursesWithSessions } from "@/lib/queries";
import ScheduleShowcase from "@/components/ScheduleShowcase";
import Link from "next/link";
import { CalendarDays, Users, ArrowRight } from "lucide-react";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata = { title: "Class Schedule | ANEW CPR Services", description: "Upcoming CPR, BLS, First Aid and AED classes in the Nashville area — view dates, times, availability and register online." };

export default async function ClassSchedulePage() {
  const [schedule, { courses }] = await Promise.all([getSchedule(), getCoursesWithSessions()]);
  const open = schedule.filter(s => s.status === "open" && s.seatsTotal > s.seatsBooked);
  return (
    <div>
      <section className="bg-sky-soft/70 border-b border-sky/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson flex items-center gap-2"><span className="h-px w-8 bg-crimson" />Class Schedule</p>
          <h1 className="font-display text-[40px] sm:text-[52px] leading-tight text-navy mt-4">Find Your Class Date</h1>
          <p className="text-slate2 text-[16.5px] mt-3 max-w-2xl leading-relaxed">Live dates and seat availability for every ANEW training program. Choose a session to reserve your seat — registration is confirmed personally by our team.</p>
          <div className="flex flex-wrap gap-3 mt-7">
            <Link href="/booking" className="bg-navy hover:bg-crimson text-white font-semibold px-7 py-3.5 rounded-full inline-flex items-center gap-2 transition">Book a Class <ArrowRight size={16} /></Link>
            <Link href="/group-training" className="bg-white border border-sky text-navy hover:border-navy font-semibold px-7 py-3.5 rounded-full transition">Request Group Training</Link>
          </div>
          <div className="flex flex-wrap gap-x-8 gap-y-3 mt-8 text-[13px] text-slate2">
            <span className="flex items-center gap-2"><CalendarDays size={15} className="text-crimson" />{schedule.length} upcoming sessions</span>
            <span className="flex items-center gap-2"><Users size={15} className="text-crimson" />{open.reduce((a, s) => a + (s.seatsTotal - s.seatsBooked), 0)} seats available</span>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <ScheduleShowcase sessions={schedule} heading="All Upcoming Classes" subheading="Filter by program category, move between weeks, or switch to calendar view." />
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="font-display text-[30px] text-navy">Programs in the schedule</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
          {courses.map(c => (
            <Link key={c.id} href={`/training/${c.slug}`} className="bg-white rounded-2xl border border-sky/50 p-5 card-hover flex gap-4">
              <img src={c.image} alt="" className="w-16 h-20 object-cover rounded-lg shrink-0" />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-lavender">{c.category}</p>
                <p className="font-display text-[17px] text-navy leading-snug mt-0.5">{c.title}</p>
                <p className="text-[12.5px] text-slate2 mt-1">{money(c.priceCents)} · {c.duration}</p>
                <p className="text-[11.5px] font-semibold text-crimson mt-1">{c.sessions.length} upcoming date{c.sessions.length === 1 ? "" : "s"}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
