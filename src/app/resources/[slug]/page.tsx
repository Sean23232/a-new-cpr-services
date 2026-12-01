import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeed } from "@/lib/seed";
import { notFound } from "next/navigation";
import Link from "next/link";
import { CalendarDays, UserRound, ArrowLeft, ArrowRight } from "lucide-react";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params; await ensureSeed();
  const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  const p = rows[0]; if (!p) return { title: "Article not found" };
  return { title: p.seoTitle || `${p.title} | ANEW CPR Services`, description: p.seoDesc || p.excerpt, openGraph: { title: p.title, description: p.excerpt, images: [p.image] } };
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; await ensureSeed();
  const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  const post = rows[0]; if (!post || !post.published) notFound();
  const all = await db.select().from(posts).where(eq(posts.published, true));
  const related = all.filter(p => p.id !== post.id && p.category === post.category).concat(all.filter(p => p.id !== post.id && p.category !== post.category)).slice(0, 3);
  return (
    <div className="bg-mist min-h-screen">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link href="/resources" className="inline-flex items-center gap-1.5 text-sm font-bold text-crimson"><ArrowLeft size={15} /> All Resources</Link>
        <p className="mt-6 inline-block bg-softred text-crimson text-[11px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wide">{post.category}</p>
        <h1 className="font-display text-4xl sm:text-5xl leading-tight text-navy mt-4">{post.title}</h1>
        <p className="text-lg text-slate2 leading-relaxed mt-4">{post.excerpt}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500 mt-5 pb-6 border-b border-sky/60">
          <span className="flex items-center gap-1.5"><UserRound size={15} />By {post.author}</span>
          <span className="flex items-center gap-1.5"><CalendarDays size={15} />{new Date(post.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
        </div>
        <img src={post.image} alt={post.title} className="w-full h-[340px] sm:h-[420px] object-cover rounded-[24px] mt-8 shadow-lg" />
        <div className="bg-white rounded-[24px] border border-sky/50 p-7 sm:p-10 mt-8 shadow-sm">
          {post.content.split("\n").filter(Boolean).map((para: string, i: number) => <p key={i} className="text-[17px] text-slate-600 leading-[1.85] mb-5 last:mb-0">{para}</p>)}
          <div className="mt-8 bg-softred/70 border border-red-100 rounded-2xl p-5 text-sm text-slate-600 leading-relaxed">
            <b className="text-navy">Educational content only.</b> Articles on this site provide general safety education and do not replace professional medical advice or formal training. In an emergency, call emergency services immediately.
          </div>
        </div>
        <div className="bg-navy text-white rounded-[24px] p-8 mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div><h3 className="font-display text-xl">Put Knowledge Into Practice</h3><p className="text-slate-300 text-sm mt-1">Hands-on training builds the confidence articles can't.</p></div>
          <Link href="/training" className="bg-crimson hover:bg-crimson-dark text-white font-bold px-6 py-3 rounded-full inline-flex items-center gap-2 shrink-0">Explore Classes <ArrowRight size={15} /></Link>
        </div>
      </article>
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="font-display text-2xl text-navy">Related Articles</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {related.map(p => (
            <Link key={p.id} href={`/resources/${p.slug}`} className="group bg-white rounded-[22px] border border-sky/50 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition">
              <img src={p.image} alt={p.title} className="h-44 w-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" />
              <div className="p-6"><p className="text-[11px] font-bold tracking-widest uppercase text-crimson">{p.category}</p><h3 className="font-display font-semibold text-navy mt-2 group-hover:text-crimson">{p.title}</h3></div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
