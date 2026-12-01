import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getBooklets } from "@/lib/queries";
import ResourcesClient from "@/components/ResourcesClient";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resources & Course Booklets | ANEW CPR Services", description: "CPR education articles, first aid awareness, safety preparation guidance, and course booklet references from ANEW CPR Services." };

export default async function Resources() {
  const [rows, booklets] = await Promise.all([db.select().from(posts).where(eq(posts.published, true)).orderBy(desc(posts.createdAt)), getBooklets()]);
  return <ResourcesClient posts={rows} booklets={booklets} />;
}
