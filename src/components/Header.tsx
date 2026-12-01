"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "./CartContext";
import { Menu, X, ShoppingCart, Search, User, ChevronDown, ArrowRight, CalendarDays, Phone } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import Logo from "./Logo";

type NavItem = { label: string; href: string };

export default function Header({ settings }: { settings: Record<string, string> }) {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  let nav: NavItem[] = [
    { label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "Training Programs", href: "/training" },
    { label: "Class Schedule", href: "/class-schedule" }, { label: "Group Training", href: "/group-training" },
    { label: "Resources", href: "/resources" }, { label: "Contact", href: "/contact" },
  ];
  try { const parsed = JSON.parse(settings.navItems || "null"); if (Array.isArray(parsed) && parsed.length) nav = parsed; } catch {}
  const programLinks = [
    { href: "/training?cat=CPR%20%26%20AED", label: "CPR, First Aid & AED" },
    { href: "/training?cat=Healthcare%20Providers", label: "For Healthcare Providers" },
    { href: "/training?cat=Workplace%20Safety", label: "Workplace & Teams" },
    { href: "/training?cat=Family%20%26%20Community", label: "Family & Community" },
    { href: "/class-schedule", label: "Upcoming Class Schedule" },
  ];
  const announcement = settings.announcement || "";
  const showBar = settings.announcementEnabled !== "false" && !!announcement;

  return (
    <>
      {showBar && (
        <div className="bg-navy text-white text-center text-[12.5px] py-2 px-4 relative z-50">
          <span className="text-sky-200">•</span> <Link href="/class-schedule" className="hover:underline underline-offset-4">{announcement} <span className="text-pink-200 font-semibold">View schedule →</span></Link>
        </div>
      )}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-sky/40 shadow-[0_2px_24px_rgba(41,47,88,.06)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[80px] flex items-center justify-between gap-3">
          <Logo src={settings.logoUrl} size={50} />

          <nav className="hidden xl:flex items-center gap-0.5 text-[14.5px] font-medium text-navy">
            {nav.map(item => item.href === "/training" ? (
              <div key={item.href} className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
                <Link href={item.href} className={`px-3 py-2 rounded-full inline-flex items-center gap-1 transition hover:text-crimson ${pathname.startsWith("/training") ? "text-crimson" : ""}`}>
                  {item.label} <ChevronDown size={14} className={drop ? "rotate-180 transition" : "transition"} />
                </Link>
                {drop && (
                  <div className="absolute top-full left-0 pt-2 w-72 fade-up">
                    <div className="bg-white rounded-2xl border border-sky/50 shadow-[0_28px_60px_rgba(41,47,88,.18)] p-2 overflow-hidden">
                      <p className="px-4 pt-2 pb-1 text-[10px] font-bold tracking-[0.18em] uppercase text-lavender">Browse Training</p>
                      {programLinks.map(p => <Link key={p.href} href={p.href} onClick={() => setDrop(false)} className="flex justify-between items-center px-4 py-2.5 rounded-xl hover:bg-sky-soft hover:text-crimson text-[13.5px] transition">{p.label}<ArrowRight size={13} /></Link>)}
                      <div className="mt-1 bg-sky-soft/70 rounded-xl px-4 py-3 text-[11.5px] text-slate2 leading-relaxed">Course dates and availability update in real time from our class schedule.</div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={item.href} className={`px-3 py-2 rounded-full transition hover:text-crimson ${pathname === item.href ? "text-crimson" : ""}`}>{item.label}</Link>
            ))}
          </nav>

          <div className="flex items-center gap-1 sm:gap-1.5">
            <button aria-label="Search courses" onClick={() => setSearchOpen(!searchOpen)} className="w-10 h-10 grid place-items-center rounded-full hover:bg-sky-soft text-navy transition"><Search size={19} /></button>
            <Link aria-label="Student account" href="/student/login" className="hidden sm:grid w-10 h-10 place-items-center rounded-full hover:bg-sky-soft text-navy transition"><User size={19} /></Link>
            <Link aria-label="Shopping cart" href="/cart" className="relative w-10 h-10 grid place-items-center rounded-full hover:bg-sky-soft text-navy transition">
              <ShoppingCart size={19} />
              {count > 0 && <span className="absolute -top-0.5 -right-0.5 bg-crimson text-white text-[10px] font-bold w-5 h-5 rounded-full grid place-items-center">{count}</span>}
            </Link>
            <Link href="/booking" className="hidden md:inline-flex bg-navy hover:bg-deep text-white text-[13.5px] font-semibold px-5 py-2.5 rounded-full transition hover:-translate-y-0.5 shadow-sm">Book a Class</Link>
            <button aria-label="Open menu" onClick={() => setOpen(true)} className="xl:hidden w-10 h-10 grid place-items-center rounded-full hover:bg-sky-soft text-navy"><Menu size={22} /></button>
          </div>
        </div>

        {searchOpen && (
          <div className="border-t border-sky/40 bg-white px-4 py-3 fade-up">
            <form className="max-w-3xl mx-auto flex gap-2" onSubmit={e => { e.preventDefault(); router.push(`/training?q=${encodeURIComponent(q)}`); setSearchOpen(false); }}>
              <input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search training — BLS, Heartsaver, first aid, workplace…" className="flex-1 rounded-full border border-sky/70 bg-mist px-5 py-3 text-sm" />
              <button className="bg-navy text-white px-6 rounded-full text-sm font-semibold">Search</button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile slide-out */}
      {open && (
        <div className="fixed inset-0 z-50 xl:hidden">
          <div className="absolute inset-0 bg-navy/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[86%] max-w-[360px] bg-white shadow-2xl slide-in flex flex-col">
            <div className="flex items-center justify-between px-5 h-[80px] border-b border-sky/40">
              <Logo src={settings.logoUrl} size={42} compact={false} />
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="w-10 h-10 rounded-full bg-mist grid place-items-center"><X size={20} /></button>
            </div>
            <nav className="flex-1 overflow-y-auto px-4 py-4">
              {nav.map(item => (
                <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className={`flex justify-between items-center py-3.5 border-b border-sky/30 font-medium ${pathname === item.href ? "text-crimson" : "text-navy"}`}>
                  {item.label}<ArrowRight size={15} className="text-crimson/70" />
                </Link>
              ))}
              <div className="mt-5 space-y-2">
                <Link href="/booking" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 bg-navy text-white font-semibold py-3.5 rounded-full"><CalendarDays size={16} /> Book a Class</Link>
                <Link href="/student/login" onClick={() => setOpen(false)} className="flex items-center justify-center gap-2 border border-sky text-navy font-semibold py-3.5 rounded-full"><User size={16} /> Student Account</Link>
              </div>
              <p className="mt-6 text-xs text-slate2 flex items-center gap-2"><Phone size={13} className="text-crimson" />{settings.email || "hello@anewcprservices.com"}</p>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
