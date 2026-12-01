import LegalPage from "@/components/LegalPage";
import { LEGAL } from "@/lib/legal";
import { getSettings } from "@/lib/seed";

export const dynamic = "force-dynamic";
export const metadata = { title: "Accessibility | ANEW CPR Services" };

export default async function Page() {
  const s = await getSettings().catch(() => ({} as Record<string, string>));
  const fallback = LEGAL["accessibility"];
  const stored = s["legal.accessibility.sections"];
  let sections: [string, string][] = fallback.sections;
  if (stored) { try { const parsed = JSON.parse(stored); if (Array.isArray(parsed) && parsed.length) sections = parsed; } catch {} }
  return (
    <LegalPage
      title={s["legal.accessibility.title"] || fallback.title}
      updated={s["legal.accessibility.updated"] || "January 2026"}
      intro={s["legal.accessibility.intro"] || fallback.intro}
      sections={sections}
    />
  );
}
