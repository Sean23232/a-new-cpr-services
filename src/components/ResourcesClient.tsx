"use client";
import { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, CalendarDays, BookOpen } from "lucide-react";

export default function ResourcesClient({ posts, booklets }: { posts: any[]; booklets: any[] }) {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const cats = ["All", ...Array.from(new Set(posts.map(p => p.category)))];
  const filtered = posts.filter(p => (cat === "All" || p.category === cat) && `${p.title} ${p.excerpt}`.toLowerCase().includes(q.toLowerCase()));
  const [first, ...rest] = filtered;

  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-sky-soft/70 border-b border-sky/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 lg:py-16">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson flex items-center gap-2"><span className="h-px w-8 bg-crimson" />Resource Center</p>
          <h1 className="font-display text-[40px] sm:text-[52px] leading-tight text-navy mt-4">Safety Knowledge, Always Available</h1>
          <p className="text-slate2 text-[16.5px] mt-3 max-w-2xl leading-relaxed">Practical articles on CPR education, first aid awareness, and everyday preparedness — plus the course booklets used in ANEW training.</p>
          <div className="relative max-w-xl mt-7">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-lavender" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search articles…" className="w-full rounded-full bg-white text-ink pl-11 pr-5 py-3.5 text-sm border border-sky/70" />
          </div>
        </div>
      </section>

      {/* BOOKLETS */}
      <section id="booklets" className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Course Materials</p>
            <h2 className="font-display text-[30px] sm:text-[38px] text-navy mt-2">Booklets & Reference Manuals</h2>
            <p className="text-slate2 text-[14px] mt-2 max-w-2xl">Materials referenced in ANEW courses. Availability is confirmed at registration; course materials remain the property of their respective publishers.</p>
          </div>
          <Link href="/booking" className="text-crimson font-semibold text-sm inline-flex items-center gap-1">Book a class <ArrowRight size={14} /></Link>
        </div>
        <div className="grid sm:grid-cols-2 gap-6 mt-7">
          {booklets.length === 0 && <div className="bg-white rounded-[22px] border border-sky/50 p-8 text-slate2 text-sm">Course booklets will be listed here.</div>}
          {booklets.map(b => (
            <article key={b.id} id={b.slug} className="bg-white rounded-[22px] border border-sky/50 p-5 sm:p-6 flex flex-col sm:flex-row gap-5 card-hover">
              <img src={b.image} alt={`${b.title} cover`} className="w-full sm:w-[132px] h-[180px] object-cover rounded-xl shadow-md shrink-0" loading="lazy" />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-crimson"><BookOpen size={12} />{b.type}</span>
                <h3 className="font-display text-[21px] text-navy leading-snug mt-1.5">{b.title}</h3>
                <p className="text-[13.5px] text-slate2 leading-relaxed mt-2">{b.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="bg-sky-soft text-navy text-[11.5px] font-semibold px-3 py-1.5 rounded-full">{b.availability}</span>
                  {b.priceCents > 0 && <span className="bg-softred text-crimson text-[11.5px] font-semibold px-3 py-1.5 rounded-full">${(b.priceCents / 100).toFixed(2)}</span>}
                </div>
                {b.fileUrl ? <a href={b.fileUrl} className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-crimson mt-3">View resource <ArrowRight size={13} /></a> : <Link href="/contact" className="inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-crimson mt-3">Ask about this material <ArrowRight size={13} /></Link>}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap gap-2">
          {cats.map(c => <button key={c} onClick={() => setCat(c)} className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition ${cat === c ? "bg-navy text-white" : "bg-white text-navy border border-sky/60 hover:border-navy"}`}>{c}</button>)}
        </div>
        {filtered.length === 0 && <div className="bg-white rounded-[22px] border border-sky/60 text-center py-16 mt-6 px-6"><p className="font-display text-[24px] text-navy">No articles match your search</p><p className="text-slate2 text-sm mt-2">Try different keywords or browse a category above.</p></div>}
        {first && (
          <Link href={`/resources/${first.slug}`} className="group mt-8 grid lg:grid-cols-2 bg-navy text-white rounded-[26px] overflow-hidden hover:shadow-2xl transition">
            <img src={first.image} alt={first.title} className="h-64 lg:h-full w-full object-cover group-hover:scale-[1.03] transition duration-700" />
            <div className="p-8 lg:p-12 flex flex-col justify-center">
              <p className="text-[10.5px] font-bold tracking-widest uppercase text-sky">Featured · {first.category}</p>
              <h2 className="font-display text-[30px] leading-tight mt-3 group-hover:text-sky transition">{first.title}</h2>
              <p className="text-slate-300 mt-3 leading-relaxed text-[14px]">{first.excerpt}</p>
              <span className="inline-flex items-center gap-2 font-semibold mt-6 text-sm text-sky">Read Article <ArrowRight size={15} /></span>
            </div>
          </Link>
        )}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8 pb-6">
          {rest.map(p => (
            <Link key={p.id} href={`/resources/${p.slug}`} className="group bg-white rounded-[22px] border border-sky/50 overflow-hidden card-hover">
              <div className="relative h-48 overflow-hidden bg-sky-soft"><img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" /><span className="absolute top-3 left-3 bg-white/95 text-navy text-[10.5px] font-bold px-3 py-1.5 rounded-full">{p.category}</span></div>
              <div className="p-6">
                <h3 className="font-display text-[19px] text-navy leading-snug group-hover:text-crimson">{p.title}</h3>
                <p className="text-[13.5px] text-slate2 mt-2 leading-relaxed line-clamp-3">{p.excerpt}</p>
                <p className="flex items-center gap-1.5 text-[11.5px] text-lavender mt-4 font-medium"><CalendarDays size={12} />{new Date(p.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })} · {p.author}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
