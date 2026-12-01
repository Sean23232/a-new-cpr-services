import Link from "next/link";
import { getHomepageData } from "@/lib/queries";
import { getSettings, IMGS } from "@/lib/seed";
import CourseCard from "@/components/CourseCard";
import ScheduleShowcase from "@/components/ScheduleShowcase";
import HomeInteractive from "@/components/HomeInteractive";
import { ArrowRight, CheckCircle2, HeartHandshake, GraduationCap, ShieldCheck, Sparkles, BookOpen, ArrowUpRight } from "lucide-react";
import Logo, { LogoMark } from "@/components/Logo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const s = await getSettings();
  const { courses, schedule, booklets, faqs, testimonials } = await getHomepageData();
  const featured = (courses.filter(c => c.featured).length ? courses.filter(c => c.featured) : courses).slice(0, 3);
  const upNext = schedule.filter(x => x.status === "open" && x.seatsTotal > x.seatsBooked).slice(0, 3);

  return (
    <div className="bg-white">
      {/* HERO */}
      <section className="relative overflow-hidden bg-white hero-glow">
        <div className="absolute top-0 left-0 right-0 h-[420px] bg-gradient-to-b from-sky-soft/70 to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 pb-16 lg:pt-16 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 items-center relative">
          <div className="fade-up">
            <p className="inline-flex items-center gap-2 text-[10.5px] font-bold tracking-[0.24em] uppercase text-crimson">
              <span className="h-px w-8 bg-crimson inline-block" /> Professional CPR & First Aid Training
            </p>
            <h1 className="font-display text-[43px] leading-[1.05] sm:text-[58px] xl:text-[68px] text-navy mt-5">
              Be Prepared.<br />Make Every <em className="text-crimson not-italic">Second</em> Count.
            </h1>
            <p className="mt-6 text-[17px] text-slate2 leading-relaxed max-w-xl">
              Professional CPR and First Aid training designed to help individuals, healthcare providers, and businesses build the knowledge and confidence to respond when it matters most.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/training" className="inline-flex items-center gap-2 bg-navy hover:bg-crimson text-white font-semibold px-7 py-3.5 rounded-full shadow-[0_14px_30px_rgba(41,47,88,.22)] hover:-translate-y-0.5 transition">EXPLORE TRAINING <ArrowRight size={16} /></Link>
              <Link href="/class-schedule" className="inline-flex items-center gap-2 bg-white border border-sky text-navy hover:border-navy font-semibold px-7 py-3.5 rounded-full transition">VIEW AVAILABLE CLASSES</Link>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[13px] text-slate2">
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-crimson" />Hands-on skills practice</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-crimson" />Small-group instruction</span>
              <span className="flex items-center gap-2"><CheckCircle2 size={15} className="text-crimson" />Nashville-area classes</span>
            </div>
          </div>

          {/* Logo-led brand visual */}
          <div className="relative fade-up">
            <div className="relative rounded-[36px] bg-gradient-to-br from-sky-soft via-white to-softred/70 border border-sky/60 p-8 sm:p-12 shadow-[0_30px_80px_rgba(41,47,88,.12)]">
              <span className="petal-mark w-28 h-28 bg-sky/50 -top-6 -left-6 rotate-12" />
              <span className="petal-mark w-20 h-20 bg-crimson/15 bottom-8 -right-4 -rotate-12" />
              <div className="relative flex flex-col items-center text-center">
                <div className="floaty"><LogoMark size={200} src={s.logoUrl} /></div>
                <p className="font-display text-[34px] leading-none text-navy mt-6">ANEW</p>
                <p className="font-display text-[19px] text-crimson tracking-[0.14em] uppercase mt-1.5">CPR Services</p>
                <p className="text-[12px] text-lavender mt-4 max-w-[240px] leading-relaxed">CPR & First Aid Certification · Professional Training for Individuals, Healthcare Providers, and Businesses.</p>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 sm:left-4 bg-white rounded-2xl shadow-[0_20px_45px_rgba(41,47,88,.16)] border border-sky/40 p-4 max-w-[235px]">
              <p className="text-[10px] font-bold uppercase tracking-wider text-crimson flex items-center gap-1.5"><HeartHandshake size={13} /> Next available</p>
              {upNext[0] ? (
                <>
                  <p className="font-display text-[17px] text-navy mt-1 leading-snug">{upNext[0].courseTitle}</p>
                  <p className="text-[12px] text-slate2 mt-0.5">{new Date(upNext[0].date + "T12:00:00").toLocaleDateString("en-US", { month: "long", day: "numeric" })} · {upNext[0].startTime}</p>
                  <Link href={`/booking?course=${upNext[0].slug}&session=${upNext[0].id}`} className="text-[12px] font-semibold text-crimson inline-flex items-center gap-1 mt-1.5">Reserve a seat <ArrowRight size={12} /></Link>
                </>
              ) : <p className="text-[12.5px] text-slate2 mt-1">New dates opening soon.</p>}
            </div>
            <div className="absolute -top-3 right-2 sm:right-6 bg-navy text-white rounded-xl px-4 py-2.5 shadow-lg">
              <p className="text-[10px] uppercase tracking-widest text-sky font-bold">Enrolling now</p>
              <p className="font-display text-[15px]">BLS Provider · Heartsaver</p>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="max-w-3xl">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Why Training Matters</p>
          <h2 className="font-display text-[32px] sm:text-[44px] leading-tight text-navy mt-3">Preparedness Begins With Knowledge.</h2>
          <p className="text-slate2 text-[16.5px] mt-4 leading-relaxed">Emergencies rarely announce themselves. The first person to respond is usually someone nearby — a colleague, a parent, a coach, a neighbor. Professional training turns uncertainty into a calm, practiced sequence.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 mt-10">
          {[
            { n: "01", icon: GraduationCap, t: "Professional Education", d: "Structured curriculum delivered by an experienced instructor, with clear standards and practical context for every skill." },
            { n: "02", icon: HeartHandshake, t: "Practical Training", d: "Hands-on repetition on training equipment, with individual feedback, so technique becomes second nature." },
            { n: "03", icon: ShieldCheck, t: "Confidence Through Preparation", d: "Scenario practice and a simple response framework help you act decisively in the moments that matter." },
          ].map(x => (
            <div key={x.t} className="relative bg-white rounded-[22px] border border-sky/50 p-7 card-hover">
              <p className="font-display text-[44px] leading-none text-sky">{x.n}</p>
              <span className="w-11 h-11 rounded-xl bg-softred text-crimson grid place-items-center mt-4"><x.icon size={21} /></span>
              <h3 className="font-display text-[21px] text-navy mt-4">{x.t}</h3>
              <p className="text-[13.5px] text-slate2 leading-relaxed mt-2">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROGRAMS */}
      <section className="bg-mist border-y border-sky/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Training Programs</p>
              <h2 className="font-display text-[32px] sm:text-[44px] text-navy mt-3">Explore Our Training Programs</h2>
              <p className="text-slate2 mt-3 max-w-xl text-[15px]">Certification courses for healthcare providers, workplaces, and community members — with live dates and seat availability.</p>
            </div>
            <Link href="/training" className="font-semibold text-crimson inline-flex items-center gap-1 hover:gap-2 transition-all">View all programs <ArrowUpRight size={16} /></Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-10">
            {featured.map(c => <CourseCard key={c.id} c={c} nextDate={c.nextDate || undefined} />)}
          </div>
        </div>
      </section>

      {/* SCHEDULE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <ScheduleShowcase sessions={schedule} heading="Featured Class Schedule" subheading="Browse upcoming classes by week — switch to calendar view for a quick overview of available dates." />
      </section>

      {/* WHY / EDITORIAL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 lg:pb-24 grid lg:grid-cols-2 gap-12 items-center">
        <div className="relative">
          <img src={IMGS.hero} alt="ANEW CPR instructor teaching an adult student CPR on a training manikin" className="rounded-[28px] w-full h-[440px] object-cover shadow-[0_24px_60px_rgba(41,47,88,.16)]" loading="lazy" />
          <div className="absolute -bottom-5 right-4 sm:right-8 bg-white rounded-2xl border border-sky/50 shadow-xl px-5 py-4 max-w-[250px]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-lavender">Instruction that sticks</p>
            <p className="font-display text-[18px] text-navy leading-snug mt-1">Practice first. Confidence follows.</p>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Why ANEW CPR Services</p>
          <h2 className="font-display text-[32px] sm:text-[44px] leading-tight text-navy mt-3">Training That Prepares You for Real Life.</h2>
          <p className="text-slate2 text-[16px] leading-relaxed mt-4">Our classes are built for the way people actually learn — clear explanations, generous practice time, and a supportive pace. You leave with more than a certificate: you leave with a plan.</p>
          <ul className="mt-6 space-y-4">
            {[
              ["Skills you can use immediately", "Every session centers on hands-on practice with individual instructor feedback."],
              ["A calm, welcoming classroom", "First-time learners and returning professionals are equally at home here."],
              ["Training that fits your world", "Public classes, workplace sessions, and group training tailored to your team."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3.5">
                <span className="w-8 h-8 rounded-full bg-sky-soft text-navy grid place-items-center shrink-0 mt-0.5"><CheckCircle2 size={16} /></span>
                <div><p className="font-semibold text-navy text-[15px]">{t}</p><p className="text-[13.5px] text-slate2 leading-relaxed mt-0.5">{d}</p></div>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/training" className="bg-navy hover:bg-crimson text-white font-semibold px-7 py-3.5 rounded-full transition">Explore Training</Link>
            <Link href="/about" className="border border-sky text-navy hover:border-navy font-semibold px-7 py-3.5 rounded-full transition">Meet Your Instructor</Link>
          </div>
        </div>
      </section>

      {/* ABOUT PREVIEW */}
      <section className="bg-navy text-white relative overflow-hidden">
        <div className="absolute -top-20 right-0 w-80 h-80 rounded-full bg-sky/15 blur-3xl" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20 grid lg:grid-cols-[340px_1fr] gap-10 items-center relative">
          <div className="relative">
            <img src={IMGS.clinical} alt="Instructor supporting learners during skills practice" className="rounded-[26px] w-full h-[340px] object-cover shadow-2xl" loading="lazy" />
            <span className="absolute bottom-4 left-4 bg-white/95 text-navy text-[10.5px] font-bold px-3 py-1.5 rounded-full">Profile editable by ANEW</span>
          </div>
          <div>
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-sky">About ANEW CPR Services</p>
            <h2 className="font-display text-[32px] sm:text-[42px] leading-tight mt-3">{s.instructorName || "Ruth"} — {s.instructorTitle || "Founder & Lead Instructor"}</h2>
            <p className="text-slate-300 leading-relaxed mt-4 max-w-2xl">{(s.instructorBio || "").slice(0, 430)}{(s.instructorBio || "").length > 430 ? "…" : ""}</p>
            <div className="grid sm:grid-cols-3 gap-4 mt-7">
              {[["Individual Classes", "Open enrollment"], ["Healthcare Providers", "BLS training"], ["Organizations", "Group sessions"]].map(([t, d]) => (
                <div key={t} className="bg-white/8 border border-white/15 rounded-xl px-4 py-3.5"><p className="font-semibold text-[13.5px]">{t}</p><p className="text-[11.5px] text-slate-300 mt-0.5">{d}</p></div>
              ))}
            </div>
            <Link href="/about" className="inline-flex items-center gap-2 mt-7 text-sky font-semibold text-sm hover:text-white">Read the full story <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>

      {/* GROUP */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="rounded-[28px] overflow-hidden bg-sky-soft border border-sky/60 grid lg:grid-cols-2 items-stretch">
          <div className="p-8 sm:p-12">
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Group & Workplace Training</p>
            <h2 className="font-display text-[32px] sm:text-[40px] leading-tight text-navy mt-3">Prepared Teams Make a Difference.</h2>
            <p className="text-slate2 mt-4 leading-relaxed">Businesses, schools, healthcare teams, and community organizations can request training tailored to their people, space, and schedule. Tell us about your group and we'll build a session that fits.</p>
            <ul className="mt-5 space-y-2.5">
              {["Flexible dates and on-site options", "Curriculum shaped around your setting", "One coordinated session for your whole team"].map(t => <li key={t} className="flex gap-2.5 text-[14px] text-navy"><CheckCircle2 size={17} className="text-crimson shrink-0 mt-0.5" />{t}</li>)}
            </ul>
            <Link href="/group-training" className="inline-flex items-center gap-2 bg-navy hover:bg-crimson text-white font-semibold px-7 py-3.5 rounded-full mt-7 transition">REQUEST GROUP TRAINING <ArrowRight size={16} /></Link>
          </div>
          <img src={IMGS.group} alt="Team practicing CPR skills together during group training" className="h-64 lg:h-full w-full object-cover" loading="lazy" />
        </div>
      </section>

      {/* BOOKLETS */}
      <section className="bg-mist border-y border-sky/40" id="booklets">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Course Materials</p>
              <h2 className="font-display text-[32px] sm:text-[44px] text-navy mt-3">Booklets & Training Resources</h2>
              <p className="text-slate2 mt-3 max-w-xl text-[15px]">Course reference materials used in ANEW classes, with descriptions and availability managed in the admin library.</p>
            </div>
            <Link href="/resources#booklets" className="font-semibold text-crimson inline-flex items-center gap-1">Browse resources <ArrowRight size={15} /></Link>
          </div>
          <div className="grid sm:grid-cols-2 gap-6 mt-9">
            {booklets.map(b => (
              <div key={b.id} className="bg-white rounded-[22px] border border-sky/50 overflow-hidden flex gap-5 p-5 card-hover">
                <img src={b.image} alt={`${b.title} booklet cover`} className="w-[104px] h-[140px] object-cover rounded-xl shadow-md shrink-0" loading="lazy" />
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-crimson"><BookOpen size={12} />{b.type}</span>
                  <h3 className="font-display text-[20px] text-navy leading-snug mt-1.5">{b.title}</h3>
                  <p className="text-[13px] text-slate2 leading-relaxed mt-1.5 line-clamp-3">{b.description}</p>
                  <p className="text-[12px] font-semibold text-navy mt-2">{b.availability}</p>
                  <Link href={`/resources#${b.slug}`} className="text-[12.5px] font-semibold text-crimson inline-flex items-center gap-1 mt-2 hover:gap-2 transition-all">View details <ArrowRight size={13} /></Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <HomeInteractive testimonials={testimonials} faqs={faqs} />

      {/* FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="bg-navy rounded-[30px] px-6 py-14 sm:p-16 text-center text-white relative overflow-hidden">
          <span className="petal-mark w-64 h-64 bg-crimson/25 -top-16 -left-10" />
          <span className="petal-mark w-56 h-56 bg-sky/15 -bottom-16 -right-10 rotate-45" />
          <div className="relative">
            <LogoMark size={70} src={s.logoUrl} />
            <h2 className="font-display text-[32px] sm:text-[48px] leading-tight mt-4 max-w-3xl mx-auto">Ready to Take the Next Step?</h2>
            <p className="text-slate-300 mt-3 max-w-xl mx-auto">Join an upcoming class, or talk with ANEW CPR Services about training for your organization.</p>
            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <Link href="/training" className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-8 py-3.5 rounded-full inline-flex items-center gap-2 transition">Explore Classes <ArrowRight size={16} /></Link>
              <Link href="/contact" className="bg-white text-navy hover:bg-sky-soft font-semibold px-8 py-3.5 rounded-full transition">Contact ANEW CPR Services</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
