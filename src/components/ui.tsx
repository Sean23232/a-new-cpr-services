import Link from "next/link";
import { ReactNode } from "react";
export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.24em] text-crimson uppercase"><span className="h-px w-8 bg-crimson inline-block" />{children}</p>;
}
export function Btn({ href, children, variant = "primary", className = "" }: { href?: string; children: ReactNode; variant?: "primary" | "navy" | "outline" | "white"; className?: string }) {
  const base = "inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 ";
  const styles = variant === "primary" ? "bg-navy text-white hover:bg-crimson" : variant === "navy" ? "bg-navy text-white hover:bg-deep" : variant === "white" ? "bg-white text-navy hover:bg-sky-soft border border-sky" : "border border-sky bg-white text-navy hover:border-navy";
  if (href) return <Link href={href} className={base + styles + " " + className}>{children}</Link>;
  return <button className={base + styles + " " + className}>{children}</button>;
}
export const inputCls = "w-full rounded-xl border border-sky/70 bg-white px-4 py-3 text-sm text-ink placeholder:text-lavender/70 transition";
export const labelCls = "block text-[11px] font-bold tracking-wide text-lavender uppercase mb-1.5";
