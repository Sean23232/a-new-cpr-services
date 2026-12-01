"use client";
import { useEffect, useState, ReactNode } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { LayoutDashboard, CalendarDays, UserRound, LogOut, BookOpen, LifeBuoy } from "lucide-react";

export type StudentUser = { id: string; name: string; email: string; role: string; phone: string };

export function useStudent() {
  const [user, setUser] = useState<StudentUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(d => { setUser(d.user); setLoading(false); if (!d.user) router.push("/student/login"); }).catch(() => setLoading(false));
  }, []);
  return { user, loading };
}

export async function logout(router: any) {
  await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) });
  router.push("/"); router.refresh();
}

export default function AccountShell({ user, children }: { user: StudentUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const links = [
    { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/bookings", label: "My Bookings", icon: CalendarDays },
    { href: "/student/profile", label: "Profile", icon: UserRound },
    { href: "/training", label: "Browse Classes", icon: BookOpen },
    { href: "/student/support", label: "Support", icon: LifeBuoy },
  ];
  return (
    <div className="bg-mist min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid lg:grid-cols-[260px_1fr] gap-6 items-start">
        <aside className="bg-navy text-white rounded-[22px] p-6 lg:sticky lg:top-28">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-crimson grid place-items-center font-display text-lg">{user.name.split(" ").map(w => w[0]).slice(0,2).join("")}</span>
            <div className="min-w-0"><p className="font-display font-semibold truncate">{user.name}</p><p className="text-xs text-slate-300 truncate">{user.email}</p></div>
          </div>
          <nav className="mt-6 space-y-1">
            {links.map(l => (
              <Link key={l.href} href={l.href} className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${pathname === l.href ? "bg-white text-navy" : "text-slate-200 hover:bg-white/10"}`}><l.icon size={17} />{l.label}</Link>
            ))}
            <button onClick={() => logout(router)} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-slate-200 hover:bg-white/10 transition text-left"><LogOut size={17} />Sign Out</button>
          </nav>
          <div className="mt-6 bg-white/10 rounded-xl p-4 text-xs leading-relaxed text-slate-300">Need to reschedule or cancel? Open a booking and request a change — ANEW will confirm personally.</div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
