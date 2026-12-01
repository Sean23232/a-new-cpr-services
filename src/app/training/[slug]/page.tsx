import { db } from "@/db";
import { courses, classSessions, faqs } from "@/db/schema";
import { eq, asc } from "drizzle-orm";
import { ensureSeed, getSettings } from "@/lib/seed";
import BookingWidget from "@/components/BookingWidget";
import CourseCard from "@/components/CourseCard";
import { notFound } from "next/navigation";
import { Clock, MonitorSmartphone, Users, CheckCircle2, BadgeInfo, UserRound, CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";
import { money } from "@/lib/utils";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  await ensureSeed();
  const rows = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  const c = rows[0];
  if (!c) return { title: "Course not found — ANEW CPR Services" };
  return { title: c.seoTitle || `${c.title} | ANEW CPR Services`, description: c.seoDesc || c.shortDesc, openGraph: { title: c.title, description: c.shortDesc, images: [c.image] } };
}

export default async function CourseDetail({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await ensureSeed();
  const rows = await db.select().from(courses).where(eq(courses.slug, slug)).limit(1);
  const course = rows[0];
  if (!course || !course.published) notFound();
  const s = await getSettings();
  const sessions = await db.select().from(classSessions).where(eq(classSessions.courseId, course.id));
  const today = new Date().toISOString().slice(0, 10);
  const openSessions = sessions.filter(x => x.status === "open" && x.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const all = await db.select().from(courses).where(eq(courses.published, true));
  const related = all.filter(c => c.id !== course.id && c.category === course.category).concat(all.filter(c => c.id !== course.id && c.category !== course.category)).slice(0, 3);
  const faqRows = await db.select().from(faqs).where(eq(faqs.published, true)).orderBy(asc(faqs.sortOrder)).limit(4);

  return (
    <div className="bg-mist">
      <section className="bg-white border-b border-sky/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
          <p className="text-[12.5px] text-slate2">
            <Link href="/" className="hover:text-crimson">Home</Link> <span className="text-sky">/</span> <Link href="/training" className="hover:text-crimson">Training Programs</Link> <span className="text-sky">/</span> <span className="text-navy font-medium">{course.title}</span>
          </p>
          <div className="grid lg:grid-cols-[1fr_360px] gap-10 items-center mt-6">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="bg-sky-soft text-navy text-[10.5px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">{course.category}</span>
                <span className="bg-white border border-sky text-navy text-[10.5px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">{course.format}</span>
                {course.isSample && <span className="bg-softred text-crimson text-[10.5px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">Sample listing — editable</span>}
              </div>
              <h1 className="font-display text-[36px] sm:text-[48px] leading-[1.08] text-navy mt-4">{course.title}</h1>
              <p className="text-slate2 text-[16px] mt-4 max-w-2xl leading-relaxed">{course.shortDesc}</p>
              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-6 text-[13.5px] text-slate2">
                <span className="flex items-center gap-2"><Clock size={15} className="text-crimson" />{course.duration}</span>
                <span className="flex items-center gap-2"><MonitorSmartphone size={15} className="text-crimson" />{course.format}</span>
                <span className="flex items-center gap-2"><Users size={15} className="text-crimson" />Up to {course.capacity} learners</span>
                <span className="flex items-center gap-2"><CalendarDays size={15} className="text-crimson" />{openSessions.length} upcoming dates</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 mt-7">
                <p className="font-display text-[30px] text-navy">{money(course.priceCents)} <span className="text-[13px] font-sans font-medium text-slate2">/ person</span></p>
                <a href="#book" className="bg-navy hover:bg-crimson text-white font-semibold px-6 py-3 rounded-full text-sm transition">Reserve Your Seat</a>
                <Link href="/class-schedule" className="text-sm font-semibold text-crimson inline-flex items-center gap-1">See all dates <ArrowRight size={14} /></Link>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-[24px] overflow-hidden border border-sky/50 bg-sky-soft shadow-[0_24px_60px_rgba(41,47,88,.14)]">
                <img src={course.image} alt={`${course.title} course materials`} className="w-full h-[330px] object-cover" />
              </div>
              <div className="absolute -bottom-4 left-4 bg-white rounded-xl border border-sky/50 shadow-lg px-4 py-2.5">
                <p className="text-[10px] uppercase tracking-wider font-bold text-lavender">Instructor</p>
                <p className="font-display text-[15px] text-navy">{s.instructorName || "Ruth"}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[1fr_380px] gap-8 items-start">
        <div className="space-y-5 min-w-0">
          <section className="bg-white rounded-[22px] border border-sky/50 p-7 sm:p-8">
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Course Overview</p>
            <h2 className="font-display text-[27px] text-navy mt-2">About This Course</h2>
            <p className="text-slate2 leading-relaxed mt-3 text-[15px]">{course.overview}</p>
            <h3 className="font-display text-[20px] text-navy mt-7">What You'll Learn</h3>
            <ul className="mt-3 grid sm:grid-cols-2 gap-2.5">
              {(course.objectives || []).map((o: string) => <li key={o} className="flex gap-2.5 text-[14px] text-ink"><CheckCircle2 size={17} className="text-crimson shrink-0 mt-0.5" />{o}</li>)}
            </ul>
          </section>
          <div className="grid sm:grid-cols-2 gap-5">
            <div className="bg-white rounded-[22px] border border-sky/50 p-7">
              <h3 className="font-display text-[19px] text-navy">Who Should Attend</h3>
              <p className="text-slate2 text-[13.5px] leading-relaxed mt-2">{course.whoShouldAttend}</p>
            </div>
            <div className="bg-white rounded-[22px] border border-sky/50 p-7">
              <h3 className="font-display text-[19px] text-navy">Prerequisites</h3>
              <p className="text-slate2 text-[13.5px] leading-relaxed mt-2">{course.prerequisites}</p>
            </div>
          </div>
          <section className="bg-sky-soft/80 border border-sky/60 rounded-[22px] p-7 flex gap-4">
            <BadgeInfo className="text-crimson shrink-0 mt-1" size={24} />
            <div>
              <h3 className="font-display text-[19px] text-navy">Certification Information</h3>
              <p className="text-slate2 text-[13.5px] leading-relaxed mt-1.5">{course.certificationNote}</p>
            </div>
          </section>
          <section className="bg-white rounded-[22px] border border-sky/50 p-7 flex flex-col sm:flex-row gap-5 items-start">
            <span className="w-16 h-16 rounded-2xl bg-navy text-white grid place-items-center shrink-0"><UserRound size={28} /></span>
            <div>
              <p className="text-[10.5px] font-bold tracking-widest uppercase text-crimson">Your Instructor</p>
              <h3 className="font-display text-[20px] text-navy mt-1">{s.instructorName || "Ruth"} — {s.instructorTitle || "Lead Instructor"}</h3>
              <p className="text-slate2 text-[13.5px] leading-relaxed mt-2">{(s.instructorBio || "").slice(0, 300)}{(s.instructorBio || "").length > 300 ? "…" : ""}</p>
              <Link href="/about" className="text-crimson font-semibold text-[13px] mt-2 inline-block">Read full instructor profile →</Link>
            </div>
          </section>
          <section className="bg-white rounded-[22px] border border-sky/50 p-7">
            <h3 className="font-display text-[19px] text-navy mb-4">Course FAQs</h3>
            <div className="space-y-4">
              {faqRows.map(f => <div key={f.id} className="border-b border-sky/30 last:border-0 pb-3 last:pb-0"><p className="font-semibold text-[14px] text-navy">{f.question}</p><p className="text-[13.5px] text-slate2 leading-relaxed mt-1">{f.answer}</p></div>)}
            </div>
          </section>
        </div>
        <BookingWidget course={course} sessions={openSessions} />
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-[30px] text-navy">Related Training</h2>
          <Link href="/training" className="text-sm font-semibold text-crimson inline-flex items-center gap-1">All programs <ArrowRight size={14} /></Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-7">
          {related.map(c => <CourseCard key={c.id} c={c} />)}
        </div>
      </section>
    </div>
  );
}
