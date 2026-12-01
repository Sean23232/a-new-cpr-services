import Link from "next/link";
import { Clock, MonitorSmartphone, ArrowRight, Users, CalendarDays } from "lucide-react";
import { money } from "@/lib/utils";

export default function CourseCard({ c, nextDate }: { c: any; nextDate?: string }) {
  const dateLabel = nextDate ? new Date(nextDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }) : null;
  return (
    <article className="group bg-white rounded-[22px] border border-sky/50 overflow-hidden flex flex-col card-hover">
      <div className="relative h-52 overflow-hidden bg-sky-soft">
        <img src={c.image} alt={`${c.title} — ANEW CPR Services training`} className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-700" loading="lazy" />
        <span className="absolute top-3 left-3 bg-white/95 text-navy text-[10.5px] font-bold tracking-wide uppercase px-3 py-1.5 rounded-full shadow-sm">{c.category}</span>
        {c.featured && <span className="absolute top-3 right-3 bg-crimson text-white text-[10.5px] font-bold px-3 py-1.5 rounded-full shadow-sm">Featured</span>}
        {c.isSample && <span className="absolute bottom-3 left-3 bg-navy/90 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">Sample listing</span>}
      </div>
      <div className="p-6 flex flex-col flex-1">
        <h3 className="font-display text-[20px] leading-snug text-navy group-hover:text-crimson transition">{c.title}</h3>
        <p className="mt-2 text-[13.5px] text-slate2 leading-relaxed line-clamp-3">{c.shortDesc}</p>
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[12.5px] text-slate2">
          <span className="flex items-center gap-1.5"><Clock size={13} className="text-crimson" />{c.duration}</span>
          <span className="flex items-center gap-1.5"><MonitorSmartphone size={13} className="text-crimson" />{c.format}</span>
          <span className="flex items-center gap-1.5"><Users size={13} className="text-crimson" />Max {c.capacity}</span>
        </div>
        <div className="mt-4 pt-4 border-t border-sky/40 flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold tracking-wider text-lavender uppercase">Tuition</p>
            <p className="font-display text-[22px] text-navy">{money(c.priceCents)}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold tracking-wider text-lavender uppercase">Next class</p>
            <p className="text-[13px] font-semibold text-navy flex items-center gap-1 justify-end">
              {dateLabel ? <><CalendarDays size={12} className="text-crimson" />{dateLabel}</> : <span className="text-crimson">Opening soon</span>}
            </p>
          </div>
        </div>
        <div className="mt-5 flex gap-2">
          <Link href={`/training/${c.slug}`} className="flex-1 text-center border border-sky hover:border-navy text-navy font-semibold text-[13px] py-3 rounded-full transition">View Course</Link>
          <Link href={`/booking?course=${c.slug}`} className="flex-1 text-center bg-navy hover:bg-crimson text-white font-semibold text-[13px] py-3 rounded-full transition inline-flex items-center justify-center gap-1">Book Now <ArrowRight size={14} /></Link>
        </div>
      </div>
    </article>
  );
}
