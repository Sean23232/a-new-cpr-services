import BookingWizard from "@/components/BookingWizard";
import { getCoursesWithSessions } from "@/lib/queries";

export const dynamic = "force-dynamic";
export const metadata = { title: "Book a Class | ANEW CPR Services", description: "Reserve your seat in an ANEW CPR, BLS, First Aid or AED class in eight simple steps." };

export default async function BookingPage({ searchParams }: { searchParams: Promise<{ course?: string; session?: string }> }) {
  const sp = await searchParams;
  const { courses, sessions } = await getCoursesWithSessions();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <div className="bg-mist min-h-screen">
      <section className="bg-white border-b border-sky/40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-7">
          <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-crimson">Registration</p>
          <h1 className="font-display text-[36px] sm:text-[44px] text-navy mt-2">Book Your Training</h1>
          <p className="text-slate2 mt-2 max-w-2xl leading-relaxed">Eight clear steps: choose your course, date, and time, add attendees, and submit your registration. Seats are checked server-side, so availability is always accurate.</p>
        </div>
      </section>
      <BookingWizard
        courses={courses.map(c => ({ id: c.id, slug: c.slug, title: c.title, category: c.category, shortDesc: c.shortDesc, image: c.image, duration: c.duration, format: c.format, priceCents: c.priceCents }))}
        sessions={sessions.filter(s => s.date >= today).map(s => ({ id: s.id, courseId: s.courseId, date: s.date, startTime: s.startTime, endTime: s.endTime, seatsTotal: s.seatsTotal, seatsBooked: s.seatsBooked, status: s.status, location: s.location }))}
        initialCourse={sp.course}
        initialSession={sp.session}
      />
    </div>
  );
}
