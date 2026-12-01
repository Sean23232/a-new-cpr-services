import Link from "next/link";
import { Mail, MapPin, Clock, Globe, AtSign, Share2, BookOpen } from "lucide-react";
import Logo from "./Logo";

export default function Footer({ s }: { s: Record<string, string> }) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-deep text-white mt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 pb-12 grid md:grid-cols-2 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4">
          <Logo src={s.logoUrl} variant="light" size={58} />
          <p className="mt-5 text-slate-300 text-sm leading-relaxed max-w-sm">Professional CPR and First Aid certification training for individuals, healthcare providers, and businesses. Practical instruction built around confidence and readiness.</p>
          <div className="flex gap-2.5 mt-6">
            {[[Globe, "Facebook"], [AtSign, "Instagram"], [Share2, "LinkedIn"]].map(([Icon, label]: any) => (
              <a key={label} href="https://www.anewcprservices.com/" target="_blank" rel="noreferrer" aria-label={label} className="w-10 h-10 rounded-full bg-white/10 hover:bg-crimson grid place-items-center transition"><Icon size={17} /></a>
            ))}
          </div>
        </div>
        <div className="lg:col-span-2">
          <h4 className="font-display text-lg mb-4 text-white">Explore</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            {[["Home", "/"], ["About", "/about"], ["Training Programs", "/training"], ["Class Schedule", "/class-schedule"], ["Group Training", "/group-training"], ["Resources", "/resources"], ["Contact", "/contact"], ["Student Portal", "/student/login"]].map(([l, h]) => <li key={l}><Link className="hover:text-white transition" href={h}>{l}</Link></li>)}
          </ul>
        </div>
        <div className="lg:col-span-2">
          <h4 className="font-display text-lg mb-4 text-white">Training</h4>
          <ul className="space-y-2.5 text-sm text-slate-300">
            <li><Link href="/training/bls-provider-certification" className="hover:text-white">BLS Provider</Link></li>
            <li><Link href="/training/heartsaver-cpr-first-aid-aed" className="hover:text-white">Heartsaver CPR / AED</Link></li>
            <li><Link href="/training?cat=First%20Aid" className="hover:text-white">First Aid</Link></li>
            <li><Link href="/training?cat=Workplace%20Safety" className="hover:text-white">Workplace Safety</Link></li>
            <li><Link href="/resources#booklets" className="hover:text-white inline-flex items-center gap-1.5"><BookOpen size={13} />Booklets & Materials</Link></li>
            <li><Link href="/cart" className="hover:text-white">Your Cart</Link></li>
          </ul>
        </div>
        <div className="lg:col-span-4">
          <h4 className="font-display text-lg mb-4 text-white">Get in touch</h4>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex gap-2.5"><Mail size={16} className="text-crimson shrink-0 mt-0.5" /><span className="break-all">{s.email || "hello@anewcprservices.com"}</span></li>
            <li className="flex gap-2.5"><MapPin size={16} className="text-crimson shrink-0 mt-0.5" /><span>{s.location || "Nashville, Tennessee area"}</span></li>
            <li className="flex gap-2.5"><Clock size={16} className="text-crimson shrink-0 mt-0.5" /><span>{s.hours || "Class times vary by session"}</span></li>
          </ul>
          <div className="flex flex-wrap gap-2 mt-5">
            <Link href="/booking" className="bg-crimson hover:bg-crimson-dark text-white text-[13px] font-semibold px-5 py-2.5 rounded-full transition">Book a Class</Link>
            <Link href="/group-training" className="border border-white/25 hover:border-white/60 text-[13px] font-semibold px-5 py-2.5 rounded-full transition">Group Training</Link>
          </div>
          <p className="mt-5 text-[11.5px] text-slate-400 leading-relaxed">Course listings and booklet references are prepared for ANEW CPR Services. Certification details and issuing information are confirmed directly at registration; no certifying-body affiliation is claimed on this site.</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col md:flex-row justify-between gap-3 text-xs text-slate-400">
          <p>© {year} ANEW CPR Services. All rights reserved. · <Link href="/admin/login" className="hover:text-white underline underline-offset-2">Staff Sign-In</Link></p>
          <p className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white">Terms & Conditions</Link>
            <Link href="/cancellation" className="hover:text-white">Cancellation Policy</Link>
            <Link href="/refunds" className="hover:text-white">Refund Policy</Link>
            <Link href="/accessibility" className="hover:text-white">Accessibility</Link>
            <Link href="/cookies" className="hover:text-white">Cookie Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
