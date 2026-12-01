"use client";
import { useMemo, useState } from "react";
import CourseCard from "./CourseCard";
import { Search, SlidersHorizontal } from "lucide-react";
import { inputCls } from "./ui";

export default function TrainingClient({ courses, initialQ, initialCat, initialFormat, initialSort }: { courses: any[]; initialQ: string; initialCat: string; initialFormat: string; initialSort: string }) {
  const [q, setQ] = useState(initialQ);
  const [cat, setCat] = useState(initialCat);
  const [format, setFormat] = useState(initialFormat);
  const [sort, setSort] = useState(initialSort);
  const [showCount, setShowCount] = useState(6);
  const cats = ["All", ...Array.from(new Set(courses.map(c => c.category)))];
  const formats = ["All", ...Array.from(new Set(courses.map(c => c.format)))];
  const filtered = useMemo(() => {
    let list = courses.filter(c =>
      (cat === "All" || c.category === cat) &&
      (format === "All" || c.format === format) &&
      (`${c.title} ${c.shortDesc} ${c.category}`.toLowerCase().includes(q.toLowerCase()))
    );
    if (sort === "price-low") list = [...list].sort((a, b) => a.priceCents - b.priceCents);
    if (sort === "price-high") list = [...list].sort((a, b) => b.priceCents - a.priceCents);
    if (sort === "az") list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    if (sort === "featured") list = [...list].sort((a, b) => Number(b.featured) - Number(a.featured));
    return list;
  }, [courses, q, cat, format, sort]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-[22px] border border-sky/50 p-4 sm:p-5 shadow-[0_12px_30px_rgba(41,47,88,.05)]">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={e => { setQ(e.target.value); setShowCount(6); }} placeholder="Search courses…" className={inputCls + " pl-11 rounded-full"} />
          </div>
          <select value={cat} onChange={e => { setCat(e.target.value); setShowCount(6); }} className="rounded-full border border-sky/60 px-4 py-3 text-sm bg-white font-medium">{cats.map(c => <option key={c}>{c}</option>)}</select>
          <select value={format} onChange={e => { setFormat(e.target.value); setShowCount(6); }} className="rounded-full border border-sky/60 px-4 py-3 text-sm bg-white font-medium">{formats.map(f => <option key={f}>{f}</option>)}</select>
          <select value={sort} onChange={e => setSort(e.target.value)} className="rounded-full border border-sky/60 px-4 py-3 text-sm bg-white font-medium">
            <option value="featured">Sort: Featured</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="az">Title A–Z</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {cats.map(c => <button key={c} onClick={() => setCat(c)} className={`px-4 py-1.5 rounded-full text-[13px] font-bold transition ${cat === c ? "bg-navy text-white" : "bg-sky-soft text-navy hover:bg-sky"}`}>{c}</button>)}
          <span className="ml-auto text-sm text-slate2 flex items-center gap-1.5"><SlidersHorizontal size={14} />{filtered.length} program{filtered.length !== 1 ? "s" : ""} found</span>
        </div>
      </div>
      {filtered.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-[22px] border border-sky/60 mt-6 px-6">
          <p className="font-display text-2xl text-navy">No programs match those filters</p>
          <p className="text-slate2 mt-2">Try a different search — or contact us about group training tailored to your needs.</p>
          <button onClick={() => { setQ(""); setCat("All"); setFormat("All"); }} className="mt-5 bg-navy hover:bg-crimson text-white font-semibold px-6 py-3 rounded-full">Clear Filters</button>
        </div>
      ) : (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {filtered.slice(0, showCount).map(c => <CourseCard key={c.id} c={c} nextDate={c.nextDate} />)}
          </div>
          {showCount < filtered.length && <div className="text-center mt-10"><button onClick={() => setShowCount(showCount + 6)} className="bg-white border border-sky text-navy hover:border-navy font-semibold px-8 py-3.5 rounded-full transition">Load More Programs ({filtered.length - showCount} remaining)</button></div>}
        </>
      )}
    </div>
  );
}
