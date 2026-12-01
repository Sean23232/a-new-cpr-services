import LegalPage from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";
import { getSettings } from "@/lib/seed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Refunds | ANEW CPR Services" };

export default async function Page() {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const fallback = LEGAL["refunds"];
  const stored = s["legal.refunds.sections"];
  let sections: [string, string][] = fallback.sections;
  if (stored) { try { const parsed = JSON.parse(stored); if (Array.isArray(parsed) && parsed.length) sections = parsed; } catch {} }
  return (
    <LegalPage
      title={s["legal.refunds.title"] || fallback.title}
      updated={s["legal.refunds.updated"] || "January 2026"}
      intro={s["legal.refunds.intro"] || fallback.intro}
      sections={sections}
    />
  );
}
