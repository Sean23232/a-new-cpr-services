import { Eyebrow } from "./ui";
export default function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: string; sections: [string, string][] }) {
  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-navy text-white"><div className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <Eyebrow>ANEW CPR Services</Eyebrow>
        <h1 className="font-display text-4xl sm:text-5xl mt-3">{title}</h1>
        <p className="text-slate-300 mt-3">Last updated: {updated} · This page is editable in the admin dashboard and should be reviewed by qualified legal counsel before publication.</p>
      </div></section>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="bg-white rounded-[22px] border border-sky/50 p-7 sm:p-10 shadow-sm">
          <p className="text-lg text-ink leading-relaxed">{intro}</p>
          {sections.map(([h, b]) => (
            <div key={h} className="mt-8"><h2 className="font-display text-xl text-navy">{h}</h2><p className="text-slate2 leading-relaxed mt-2 whitespace-pre-line">{b}</p></div>
          ))}
        </div>
      </div>
    </div>
  );
}
