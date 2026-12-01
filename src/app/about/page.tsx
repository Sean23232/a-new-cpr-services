import { db } from "@/db";
import { getSettings, ensureSeed, IMGS } from "@/lib/seed";
import { Eyebrow, Btn } from "@/components/ui";
import { HeartPulse, GraduationCap, Users, ShieldCheck, ArrowRight, CheckCircle2, BadgeCheck } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";
export default async function About() {
  await ensureSeed();
  const s = await getSettings();
  return (
    <div>
      <section className="bg-navy text-white relative overflow-hidden">
        <img src={IMGS.clinical} alt="" className="absolute inset-0 w-full h-full object-cover opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/90 to-transparent" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-24">
          <Eyebrow>About ANEW</Eyebrow>
          <h1 className="font-display text-4xl sm:text-6xl leading-[1.05] mt-4 max-w-3xl">Preparedness Is a Skill. We Help You Build It.</h1>
          <p className="text-slate-300 text-lg mt-5 max-w-2xl leading-relaxed">ANEW CPR Services was founded on a simple belief: ordinary people, given clear practical training, can respond with confidence in extraordinary moments.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 grid lg:grid-cols-2 gap-12 items-center">
        <div>
          <Eyebrow>Our Purpose & Mission</Eyebrow>
          <h2 className="font-display text-3xl sm:text-[40px] leading-tight text-navy mt-3">Accessible, Professional Safety Education for Every Community</h2>
          <p className="text-slate2 text-lg leading-relaxed mt-4">Our mission is to make lifesaving knowledge approachable — for the parent at home, the team at work, and the neighbor who happens to be first on scene. We teach practical skills in a calm, supportive setting, paced for real people with real questions.</p>
          <div className="grid sm:grid-cols-2 gap-4 mt-8">
            {[
              { icon: HeartPulse, t: "Life-Saving Knowledge", d: "Skills that matter in the first minutes of an emergency." },
              { icon: GraduationCap, t: "Practical Learning", d: "Hands-on practice with instructor feedback in every class." },
              { icon: Users, t: "For Individuals & Teams", d: "Public classes plus tailored group training for organizations." },
              { icon: ShieldCheck, t: "Confidence, Not Fear", d: "A calm sequence you can remember when it counts." },
            ].map(x => (
              <div key={x.t} className="bg-white rounded-2xl border border-sky/50 p-5">
                <x.icon size={22} className="text-crimson" /><h3 className="font-display font-semibold text-navy mt-2.5">{x.t}</h3><p className="text-sm text-slate2 mt-1 leading-relaxed">{x.d}</p>
              </div>
            ))}
          </div>
        </div>
        <img src={IMGS.hero} alt="Instructor teaching CPR skills to an adult student" className="rounded-[28px] w-full h-[480px] object-cover shadow-xl" loading="lazy" />
      </section>

      {/* INSTRUCTOR */}
      <section className="bg-white border-y border-sky/60/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <Eyebrow>Meet Your Instructor</Eyebrow>
          <div className="grid lg:grid-cols-[380px_1fr] gap-10 mt-8 items-start">
            <div className="relative">
              <img src={IMGS.women} alt="Lead instructor portrait during training" className="rounded-[24px] w-full h-[420px] object-cover shadow-lg" loading="lazy" />
              <span className="absolute bottom-4 left-4 bg-amber-400 text-navy text-[11px] font-bold px-3 py-1.5 rounded-full">PROFILE IN PROGRESS — EDITABLE IN DASHBOARD</span>
            </div>
            <div>
              <h2 className="font-display text-3xl sm:text-4xl text-navy">{s.instructorName || "Ruth"}</h2>
              <p className="text-crimson font-bold mt-1">{s.instructorTitle || "Founder & Lead Instructor"}</p>
              <p className="text-slate2 leading-relaxed mt-4 text-[17px]">{s.instructorBio}</p>
              <div className="mt-6 bg-mist rounded-2xl border border-sky/50 p-6">
                <h3 className="font-display font-semibold text-navy flex items-center gap-2"><BadgeCheck size={19} className="text-crimson" />Qualifications & Credentials</h3>
                <p className="text-sm text-slate2 leading-relaxed mt-2">{s.instructorCreds}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {["Verified credentials will be listed here once supplied by ANEW", "Relevant teaching experience will be added with Ruth's confirmed biography", "Additional instructor profiles can be added in the admin dashboard"].map(t => <li key={t} className="flex gap-2"><CheckCircle2 size={16} className="text-crimson shrink-0 mt-0.5" />{t}</li>)}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid lg:grid-cols-2 gap-10">
        <div className="bg-navy text-white rounded-[24px] p-8 sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl">Our Teaching Philosophy</h2>
          <p className="text-slate-300 leading-relaxed mt-4">People learn best when they feel calm, capable, and unhurried. We break skills into clear steps, practice them together, and revisit them until they feel natural. Questions are not interruptions — they are the point.</p>
          <ul className="mt-6 space-y-3 text-[15px]">{["Small groups with room to practice", "Plain-language explanations, no jargon walls", "Encouragement for first-time and returning learners alike"].map(t => <li key={t} className="flex gap-2.5"><CheckCircle2 size={18} className="text-red-300 shrink-0 mt-0.5" />{t}</li>)}</ul>
        </div>
        <div className="bg-white rounded-[24px] border border-sky/50 p-8 sm:p-10">
          <h2 className="font-display text-2xl sm:text-3xl text-navy">Our Training Approach</h2>
          <div className="mt-5 space-y-4">
            {[["1 · Understand", "The key concepts and the sequence you'll follow."], ["2 · Practice", "Guided hands-on repetition on training equipment."], ["3 · Consolidate", "Scenario walk-throughs and a personal readiness checklist."]].map(([t, d]) => <div key={t} className="flex gap-4"><span className="font-display text-crimson text-lg w-32 shrink-0">{t}</span><p className="text-slate2 text-[15px] leading-relaxed">{d}</p></div>)}
          </div>
          <Link href="/training" className="inline-flex items-center gap-2 font-bold text-crimson mt-7">Browse training programs <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-navy rounded-[30px] px-6 py-12 sm:p-14 text-center text-white relative overflow-hidden">
          <h2 className="font-display text-3xl sm:text-4xl">Ready to Become Better Prepared?</h2>
          <p className="text-red-100 mt-3 max-w-xl mx-auto">Join an upcoming class in the Nashville area, or bring training to your team.</p>
          <div className="flex flex-wrap justify-center gap-3 mt-7">
            <Link href="/training" className="bg-crimson text-white font-semibold px-8 py-3.5 rounded-full hover:-translate-y-0.5 transition">Explore Classes</Link>
            <Link href="/group-training" className="border border-white/40 text-white font-semibold px-8 py-3.5 rounded-full hover:bg-white/10">Request Group Training</Link>
          </div>
        </div>
      </section>
    </div>
  );
}
