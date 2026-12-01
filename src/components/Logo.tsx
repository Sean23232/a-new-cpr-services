import Link from "next/link";

export function LogoMark({ size = 46, src }: { size?: number; src?: string }) {
  return (
    <span className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <img src={src || "/brand/anew-mark.png"} alt="ANEW CPR Services logo" className="w-full h-full object-contain" width={size} height={size} />
    </span>
  );
}

export default function Logo({ src, variant = "dark", compact = false, size = 52 }: { src?: string; variant?: "dark" | "light"; compact?: boolean; size?: number }) {
  const navy = variant === "light" ? "#FFFFFF" : "#292F58";
  return (
    <Link href="/" className="flex items-center gap-2.5 group" aria-label="ANEW CPR Services — home">
      <LogoMark size={size} src={src} />
      {!compact && (
        <span className="leading-none">
          <span className="font-display block text-[26px] sm:text-[28px] tracking-tight" style={{ color: navy }}>ANEW</span>
          <span className="block text-[11px] sm:text-[12px] tracking-[0.16em] uppercase mt-1" style={{ color: "#E65B91", fontFamily: "Playfair Display, serif" }}>CPR Services</span>
        </span>
      )}
    </Link>
  );
}
