import { db } from "@/db";
import { courses, classSessions } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeed } from "@/lib/seed";
import TrainingClient from "@/components/TrainingClient";
import { Eyebrow } from "@/components/ui";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const dynamic = "force-dynamic";
export default async function TrainingPage({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string; format?: string; sort?: string }> }) {
  await ensureSeed();
  const sp = await searchParams;
  const all = await db.select().from(courses).where(eq(courses.published, true));
  const sessions = await db.select().from(classSessions);
  const nextFor = (id: string) => {
    const n = sessions.filter(x => x.courseId === id && x.status === "open" && x.date >= new Date().toISOString().slice(0, 10) && x.seatsBooked < x.seatsTotal).sort((a, b) => a.date.localeCompare(b.date))[0];
    return n ? new Date(n.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : undefined;
  };
  const enriched = all.map(c => ({ ...c, nextDate: nextFor(c.id) }));
  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-sky-soft/70 border-b border-sky/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <Eyebrow>Training Programs</Eyebrow>
          <h1 className="font-display text-[40px] sm:text-[52px] leading-tight text-navy mt-3">Find the Right Training for You</h1>
          <p className="text-slate2 text-[16.5px] mt-4 max-w-2xl leading-relaxed">Search CPR, BLS, first aid, and AED certification programs for individuals, healthcare providers, and businesses. Course dates and pricing update live from the ANEW schedule.</p>
          <div className="flex flex-wrap gap-3 mt-6 text-[13px] font-semibold">
            <Link href="/class-schedule" className="inline-flex items-center gap-2 bg-navy text-white px-5 py-2.5 rounded-full">View class schedule <ArrowRight size={14} /></Link>
            <Link href="/booking" className="inline-flex items-center gap-2 bg-white border border-sky text-navy px-5 py-2.5 rounded-full">Book a class</Link>
          </div>
        </div>
      </section>
      <TrainingClient courses={enriched} initialQ={sp.q || ""} initialCat={sp.cat || "All"} initialFormat={sp.format || "All"} initialSort={sp.sort || "featured"} />
    </div>
  );
}
