import type { Metadata } from "next";
import { ReactNode } from "react";
import type React from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getSettings } from "@/lib/seed";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  return {
    title: s.siteTitle || "ANEW CPR Services — CPR, First Aid & Safety Education",
    description: s.metaDesc || "Professional CPR and first aid certification training for individuals, healthcare providers, and businesses in Nashville, TN.",
    openGraph: { title: s.siteTitle || "ANEW CPR Services", description: s.metaDesc || "", type: "website", images: ["/brand/anew-mark.png"] },
    icons: { icon: s.faviconUrl || s.logoUrl || "/brand/anew-mark.png" },
  };
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const brandVars = {
    "--color-navy": s.brandNavy || "#292F58",
    "--color-deep": s.brandDeep || "#1E2340",
    "--color-crimson": s.brandPink || "#E65B91",
    "--color-softred": s.brandPinkSoft || "#FCEAF1",
    "--color-sky": s.brandBlue || "#B4C9E0",
    "--color-sky-soft": s.brandBlueSoft || "#EAF1F8",
    "--color-lavender": s.brandLavender || "#7E819D",
    "--color-mist": s.brandBg || "#F4F6FA",
    "--color-slate2": s.brandLavender || "#7E819D",
    "--font-display": `"${s.headingFont || "Playfair Display"}", Georgia, serif`,
    "--font-body": `"${s.bodyFont || "Inter"}", system-ui, sans-serif`,
  } as React.CSSProperties;
  const vars = `{
    --color-navy:${s.brandNavy || "#292F58"};
    --color-deep:${s.brandDeep || "#1E2340"};
    --color-crimson:${s.brandPink || "#E65B91"};
    --color-softred:${s.brandPinkSoft || "#FCEAF1"};
    --color-sky:${s.brandBlue || "#B4C9E0"};
    --color-sky-soft:${s.brandBlueSoft || "#EAF1F8"};
    --color-lavender:${s.brandLavender || "#7E819D"};
    --color-mist:${s.brandBg || "#F4F6FA"};
    --color-slate2:${s.brandLavender || "#7E819D"};
    --font-display:"${s.headingFont || "Playfair Display"}", Georgia, serif;
    --font-body:"${s.bodyFont || "Inter"}", system-ui, sans-serif;
  }`;
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet" />
        <style dangerouslySetInnerHTML={{ __html: `:root${vars}` }} />
      </head>
      <body style={brandVars}>
        <CartProvider>
          <Header settings={s} />
          <main>{children}</main>
          <Footer s={s} />
        </CartProvider>
      </body>
    </html>
  );
}
