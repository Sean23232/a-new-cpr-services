import { db } from "@/db";
import { pages, courses } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ensureSeed } from "@/lib/seed";
import { ArrowRight } from "lucide-react";
import { money } from "@/lib/utils";

export const dynamic = "force-dynamic";

const RESERVED = new Set(["about","training","resources","contact","cart","checkout","privacy","terms","cancellation","refunds","accessibility","cookies","account","student","admin","booking","class-schedule","group-training","api","sitemap.xml","robots.txt"]);

export default async function CmsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (RESERVED.has(slug)) notFound();
  await ensureSeed();
  const rows = await db.select().from(pages).where(eq(pages.slug, slug)).limit(1);
  const page = rows[0];
  if (!page || !page.published) notFound();
  const allCourses = await db.select().from(courses).where(eq(courses.published, true)).limit(6);
  const sections = (page.sections || []) as any[];

  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-sky-soft/70 border-b border-sky/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">ANEW CPR Services</p>
          <h1 className="font-display text-[38px] sm:text-[48px] leading-tight text-navy mt-3">{page.title}</h1>
        </div>
      </section>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {sections.length === 0 && <p className="bg-white rounded-[22px] border border-sky/50 p-8 text-slate2">This page has no sections yet. Add sections in the admin Page Builder and publish to see them here.</p>}
        {sections.map((sec, i) => {
          if (sec.type === "hero" || sec.type === "cta") return (
            <div key={i} className={`rounded-[24px] p-8 sm:p-12 text-white relative overflow-hidden ${sec.type === "cta" ? "bg-crimson" : "bg-navy"}`}>
              <span className="petal-mark w-48 h-48 bg-white/10 -top-10 -right-6" />
              <h2 className="font-display text-[30px] sm:text-[38px] leading-tight relative">{sec.heading || page.title}</h2>
              {sec.body && <p className="mt-3 opacity-90 max-w-2xl relative leading-relaxed">{sec.body}</p>}
              {sec.buttonText && <Link href={sec.buttonLink || "/contact"} className="inline-flex items-center gap-2 bg-white text-navy font-semibold px-6 py-3 rounded-full mt-6 relative">{sec.buttonText} <ArrowRight size={15} /></Link>}
            </div>
          );
          if (sec.type === "course-grid") return (
            <div key={i} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {allCourses.map(c => (
                <Link key={c.id} href={`/training/${c.slug}`} className="bg-white rounded-2xl border border-sky/50 p-5 card-hover">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-lavender">{c.category}</p>
                  <p className="font-display text-[18px] text-navy leading-snug mt-1">{c.title}</p>
                  <p className="text-[12.5px] text-slate2 mt-1.5 line-clamp-2">{c.shortDesc}</p>
                  <p className="font-display text-[18px] text-navy mt-2">{money(c.priceCents)}</p>
                </Link>
              ))}
            </div>
          );
          if (sec.type === "full-width-image" || sec.type === "gallery") return sec.image ? <img key={i} src={sec.image} alt={sec.heading || ""} className="w-full h-72 sm:h-96 object-cover rounded-[24px]" /> : null;
          if (sec.type === "feature-grid" || sec.type === "statistics") return (
            <div key={i} className="grid sm:grid-cols-3 gap-4">
              {(sec.items || [sec]).map((it: any, k: number) => <div key={k} className="bg-white rounded-2xl border border-sky/50 p-6"><p className="font-display text-[26px] text-navy">{it.heading || it.value || ""}</p><p className="text-[13px] text-slate2 mt-1">{it.body || it.label || ""}</p></div>)}
            </div>
          );
          if (sec.type === "video") return sec.buttonLink ? <div key={i} className="rounded-[24px] overflow-hidden border border-sky/50"><iframe src={sec.buttonLink} title={sec.heading || "Video"} className="w-full h-[360px]" allowFullScreen /></div> : null;
          return (
            <section key={i} className="bg-white rounded-[24px] border border-sky/50 p-7 sm:p-9">
              {sec.image && <img src={sec.image} alt={sec.heading || ""} className="w-full h-64 object-cover rounded-xl mb-5" />}
              {sec.heading && <h2 className="font-display text-[26px] text-navy">{sec.heading}</h2>}
              {sec.body && <p className="text-slate2 leading-relaxed mt-3 whitespace-pre-line">{sec.body}</p>}
              {sec.buttonText && <Link href={sec.buttonLink || "/contact"} className="inline-flex items-center gap-2 bg-navy text-white font-semibold px-6 py-3 rounded-full mt-5 text-sm">{sec.buttonText} <ArrowRight size={14} /></Link>}
            </section>
          );
        })}
      </div>
    </div>
  );
}
