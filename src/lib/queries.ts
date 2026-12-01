import { db } from "@/db";
import { courses, classSessions, resources, faqs, testimonials } from "@/db/schema";
import { eq, asc, desc } from "drizzle-orm";
import { ensureSeed } from "./seed";

export async function getCoursesWithSessions() {
  await ensureSeed();
  const [allCourses, sessions] = await Promise.all([
    db.select().from(courses).where(eq(courses.published, true)).orderBy(desc(courses.featured), asc(courses.title)),
    db.select().from(classSessions).orderBy(asc(classSessions.date)),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const enriched = allCourses.map(c => {
    const open = sessions.filter(s => s.courseId === c.id && s.status === "open" && s.date >= today);
    return {
      ...c,
      sessions: open,
      nextDate: open[0]?.date || null,
      seatsAvailable: open.reduce((a, s) => a + Math.max(0, s.seatsTotal - s.seatsBooked), 0),
    };
  });
  return { courses: enriched, sessions };
}

export async function getSchedule() {
  const { courses: cs, sessions } = await getCoursesWithSessions();
  const today = new Date().toISOString().slice(0, 10);
  return sessions
    .filter(s => s.date >= today)
    .map(s => {
      const c = cs.find(x => x.id === s.courseId);
      return {
        id: s.id, courseId: s.courseId, courseTitle: c?.title || "Training Program", slug: c?.slug || "",
        category: c?.category || "Training", date: s.date, startTime: s.startTime, endTime: s.endTime,
        duration: c?.duration || "", priceCents: c?.priceCents || 0, seatsTotal: s.seatsTotal,
        seatsBooked: s.seatsBooked, status: s.status, location: s.location,
      };
    })
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));
}

export async function getBooklets() {
  await ensureSeed();
  return db.select().from(resources).where(eq(resources.published, true)).orderBy(asc(resources.sortOrder));
}

export async function getHomepageData() {
  const { courses: cs } = await getCoursesWithSessions();
  const schedule = await getSchedule();
  const [booklets, faqRows, tests] = await Promise.all([
    getBooklets(),
    db.select().from(faqs).where(eq(faqs.published, true)).orderBy(asc(faqs.sortOrder)),
    db.select().from(testimonials).where(eq(testimonials.published, true)),
  ]);
  return { courses: cs, schedule, booklets, faqs: faqRows, testimonials: tests };
}
