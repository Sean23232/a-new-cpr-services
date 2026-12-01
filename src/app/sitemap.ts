import { db } from "@/db";
import { courses, posts, pages, resources } from "@/db/schema";
import { eq } from "drizzle-orm";
import { ensureSeed } from "@/lib/seed";
import type { MetadataRoute } from "next";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://www.anewcprservices.com";
  let courseUrls: MetadataRoute.Sitemap = [], postUrls: MetadataRoute.Sitemap = [];
  try {
    await ensureSeed();
    const cs = await db.select().from(courses).where(eq(courses.published, true));
    courseUrls = cs.map(c => ({ url: `${base}/training/${c.slug}`, changeFrequency: "weekly" as const }));
    const ps = await db.select().from(posts).where(eq(posts.published, true));
    postUrls = ps.map(p => ({ url: `${base}/resources/${p.slug}`, changeFrequency: "monthly" as const }));
    const cmsPages = await db.select().from(pages).where(eq(pages.published, true));
    const reserved = new Set(["home", "about"]);
    postUrls = postUrls.concat(cmsPages.filter(p => !reserved.has(p.slug)).map(p => ({ url: `${base}/${p.slug}`, changeFrequency: "monthly" as const })));
  } catch {}
  const staticPages = ["", "/about", "/training", "/class-schedule", "/booking", "/group-training", "/resources", "/contact", "/privacy", "/terms", "/cancellation", "/refunds", "/accessibility", "/cookies"];
  return [...staticPages.map(p => ({ url: base + p, changeFrequency: "weekly" as const })), ...courseUrls, ...postUrls];
}
