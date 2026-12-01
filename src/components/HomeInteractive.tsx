"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star, Plus, Minus, BadgeCheck } from "lucide-react";

export default function HomeInteractive({ testimonials, faqs }: { testimonials: any[]; faqs: any[] }) {
  const [ti, setTi] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const t = testimonials[ti];
  return (
    <>
      <section className="bg-sky-soft/60 border-y border-sky/50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 lg:py-20 text-center">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Student Voices</p>
          <h2 className="font-display text-3xl sm:text-[40px] text-navy mt-3">What Our Students Say</h2>
          {t ? (
            <div key={ti} className="fade-up mt-8">
              <div className="flex justify-center gap-1 text-crimson">{Array.from({ length: t.rating || 5 }).map((_, i) => <Star key={i} size={17} fill="currentColor" />)}</div>
              <blockquote className="font-display text-xl sm:text-[26px] leading-relaxed text-navy mt-5 max-w-3xl mx-auto">“{t.quote}”</blockquote>
              <p className="mt-5 font-semibold text-navy">{t.name}</p>
              <p className="text-sm text-slate2 flex items-center justify-center gap-1.5 mt-1">{t.isPlaceholder && <BadgeCheck size={14} className="text-amber-500" />}{t.role}{t.isPlaceholder ? " · Placeholder — pending verified student feedback" : ""}</p>
              <div className="flex items-center justify-center gap-3 mt-7">
                <button aria-label="Previous testimonial" onClick={() => setTi((ti - 1 + testimonials.length) % testimonials.length)} className="w-10 h-10 rounded-full border border-sky bg-white grid place-items-center hover:bg-navy hover:text-white transition"><ChevronLeft size={17} /></button>
                <div className="flex gap-2">{testimonials.map((_, i) => <button key={i} aria-label={`Testimonial ${i + 1}`} onClick={() => setTi(i)} className={`h-2 rounded-full transition-all ${i === ti ? "w-7 bg-crimson" : "w-2 bg-lavender/40"}`} />)}</div>
                <button aria-label="Next testimonial" onClick={() => setTi((ti + 1) % testimonials.length)} className="w-10 h-10 rounded-full border border-sky bg-white grid place-items-center hover:bg-navy hover:text-white transition"><ChevronRight size={17} /></button>
              </div>
            </div>
          ) : <p className="text-slate2 mt-6">Approved student feedback will appear here.</p>}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 lg:py-20">
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Common Questions</p>
          <h2 className="font-display text-3xl sm:text-[40px] text-navy mt-3">Frequently Asked Questions</h2>
        </div>
        <div className="mt-9 space-y-3">
          {faqs.map((f, i) => (
            <div key={f.id} className={`bg-white rounded-2xl border transition ${openFaq === i ? "border-sky shadow-[0_14px_34px_rgba(41,47,88,.08)]" : "border-sky/50"}`}>
              <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex justify-between items-center gap-4 text-left px-6 py-5 font-display text-[17px] text-navy">
                {f.question}
                <span className={`shrink-0 w-8 h-8 rounded-full grid place-items-center transition ${openFaq === i ? "bg-crimson text-white" : "bg-sky-soft text-navy"}`}>{openFaq === i ? <Minus size={15} /> : <Plus size={15} />}</span>
              </button>
              {openFaq === i && <p className="px-6 pb-6 text-slate2 leading-relaxed text-[14.5px] fade-up">{f.answer}</p>}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
