import { db } from "@/db";
import { courses, classSessions, posts, testimonials, faqs, settings, users, mediaAssets, pages, resources, emailTemplates } from "@/db/schema";
import { hashPassword } from "./auth";
import { eq } from "drizzle-orm";

export const BRAND = {
  mark: "/brand/anew-mark.png",
  bls: "/brand/bls-cover.jpg",
  heartsavers: "/brand/heartsaver-cover.jpg",
};

export const IMGS = {
  hero: "https://images.pexels.com/photos/33317473/pexels-photo-33317473.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=900&w=1400",
  hands: "https://images.pexels.com/photos/28271058/pexels-photo-28271058.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  hands2: "https://images.pexels.com/photos/33862096/pexels-photo-33862096.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  women: "https://images.pexels.com/photos/33317471/pexels-photo-33317471.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  infant: "https://images.pexels.com/photos/28271070/pexels-photo-28271070.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  group: "https://images.pexels.com/photos/30902100/pexels-photo-30902100.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  clinical: "https://images.pexels.com/photos/35645507/pexels-photo-35645507.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
  kids: "https://images.pexels.com/photos/34082713/pexels-photo-34082713.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200",
};

function d(offset: number) {
  const dt = new Date(); dt.setDate(dt.getDate() + offset);
  return dt.toISOString().slice(0, 10);
}

const courseSeed = [
  { slug: "adult-pediatric-cpr-aed-fundamentals", title: "Adult & Pediatric CPR / AED — Fundamentals", category: "CPR & AED", shortDesc: "A practical introduction to recognizing emergencies and responding with confidence for adults, children, and infants.", overview: "This sample course entry is provided so the booking flow can be tested end-to-end. Replace it with ANEW's verified curriculum, duration, and certification details in the dashboard before publishing. The session emphasizes hands-on practice, clear instructor guidance, and a calm, supportive pace.", whoShouldAttend: "Parents, caregivers, educators, workplace team members, coaches, and anyone who wants practical lifesaving readiness.", objectives: ["Recognize signs of a cardiac or breathing emergency", "Practice high-quality CPR technique on training manikins", "Understand how an AED is used in a typical sequence", "Build a personal plan for responding calmly under pressure"], format: "In-Person", duration: "3.5 hours", priceCents: 8500, image: IMGS.hero, capacity: 12, featured: true },
  { slug: "first-aid-awareness-workshop", title: "First Aid Awareness Workshop", category: "First Aid", shortDesc: "Everyday first-aid awareness for homes, workplaces, and community settings — what to do first, and when to call for help.", overview: "A clearly labeled sample entry. Learn a structured approach to everyday incidents: assess, act, and hand over to emergency professionals. Content must be replaced with verified ANEW material before this is offered commercially.", whoShouldAttend: "Families, office teams, childcare providers, and community volunteers.", objectives: ["Use a calm first-response sequence", "Recognize common everyday injuries and illness cues", "Prepare a practical first-aid kit", "Know when to escalate to emergency services"], format: "In-Person", duration: "2.5 hours", priceCents: 6500, image: IMGS.hands, capacity: 14, featured: true },
  { slug: "cpr-refresher-skills-practice", title: "CPR Refresher & Skills Practice", category: "CPR & AED", shortDesc: "A focused practice session for learners who have trained before and want to rebuild fluency and confidence.", overview: "Sample entry for skills maintenance. Emphasis is on repetition, feedback, and correcting common technique drift. Replace with verified refresher criteria in the dashboard.", whoShouldAttend: "Returning learners and professionals who need a skills refresh.", objectives: ["Review compression depth, rate, and recoil cues", "Practice team-based response roles", "Refresh AED pad placement and prompts", "Leave with a personal practice checklist"], format: "Blended", duration: "2 hours", priceCents: 5500, image: IMGS.hands2, capacity: 10, featured: false },
  { slug: "workplace-preparedness-essentials", title: "Workplace Preparedness Essentials", category: "Workplace Safety", shortDesc: "Help teams think clearly in an emergency: roles, communication, and practical readiness for the workplace.", overview: "Sample group-ready entry. ANEW can tailor a workplace session to your team's setting and schedule — use the Group Training inquiry to start that conversation. No certification claim is made for this sample listing.", whoShouldAttend: "Office, retail, hospitality, and operations teams; managers and safety leads.", objectives: ["Map emergency roles for your workspace", "Practice clear escalation and communication", "Identify local resources and access points", "Create a simple readiness checklist for the team"], format: "Group On-Site", duration: "Half day", priceCents: 45000, image: IMGS.group, capacity: 20, featured: true },
  { slug: "child-infant-cpr-basics", title: "Child & Infant CPR Basics for Families", category: "Family & Community", shortDesc: "A gentle, family-focused introduction to responding when a child or infant needs help.", overview: "Sample entry designed for parents, grandparents, and caregivers. Replace with verified ANEW curriculum before publication. Sessions are paced for questions and hands-on practice.", whoShouldAttend: "New and expectant parents, grandparents, babysitters, and family caregivers.", objectives: ["Distinguish adult, child, and infant response cues", "Practice age-appropriate CPR fundamentals", "Learn choking-response awareness concepts", "Build confidence to act and call for help"], format: "In-Person", duration: "2.5 hours", priceCents: 7000, image: IMGS.infant, capacity: 12, featured: false },
  { slug: "community-safety-readiness", title: "Community Safety Readiness Session", category: "Family & Community", shortDesc: "A community-friendly overview of preparedness habits that help households and neighborhoods respond together.", overview: "Sample entry for community groups, faith organizations, and neighborhood associations. Use Group Training to request a tailored session for your group.", whoShouldAttend: "Community groups, faith communities, clubs, and neighborhood associations.", objectives: ["Understand the first minutes of an emergency", "Build a household emergency contact plan", "Identify community training opportunities", "Encourage a culture of readiness"], format: "Group On-Site", duration: "2 hours", priceCents: 35000, image: IMGS.women, capacity: 25, featured: false },
];

const flagshipCourses = [
  {
    slug: "bls-provider-certification", title: "BLS Provider Certification", category: "Healthcare Providers",
    shortDesc: "Basic Life Support training designed for healthcare providers and students who need current BLS knowledge and hands-on skills practice.",
    overview: "Designed for healthcare professionals and students, this course focuses on high-quality CPR, team-based response, and use of an AED in adult, child, and infant emergencies. The BLS Provider Manual is used as the course reference. Registration details and certification issuance are confirmed directly by ANEW CPR Services.",
    whoShouldAttend: "Nurses, physicians, EMTs, dental professionals, students in clinical programs, and other healthcare providers.",
    objectives: ["Deliver high-quality CPR for adults, children, and infants", "Practice team-based resuscitation roles and communication", "Use an AED correctly within a response sequence", "Recognize and respond to choking emergencies"],
    format: "In-Person", duration: "4–5 hours", priceCents: 9000, image: BRAND.bls, capacity: 12, featured: true,
    prerequisites: "No prior certification required. Healthcare providers and students welcome.",
    certificationNote: "The BLS Provider Manual is the reference text used in class. ANEW CPR Services confirms certification details and issuing information at registration. Course listings here do not claim an affiliation with any certifying organization.",
    isBooklet: true,
  },
  {
    slug: "heartsaver-cpr-first-aid-aed", title: "Heartsaver CPR, First Aid & AED", category: "CPR & AED",
    shortDesc: "Hands-on CPR, first aid, and AED training for workplaces, schools, and community members who want practical everyday readiness.",
    overview: "A practical, approachable course built around the Heartsaver curriculum: first aid basics, CPR and AED use, and the confidence to act in the first minutes of an emergency. The Heartsaver Instructor Manual guides classroom delivery; ANEW confirms certification details at registration.",
    whoShouldAttend: "Employees, teachers, coaches, childcare providers, parents, and community volunteers.",
    objectives: ["Respond to common first aid emergencies", "Perform CPR and use an AED", "Relieve choking in adults and children", "Build a calm, correct emergency response sequence"],
    format: "In-Person", duration: "3–4 hours", priceCents: 8000, image: BRAND.heartsavers, capacity: 14, featured: true,
    prerequisites: "None — designed for non-clinical learners.",
    certificationNote: "The Heartsaver Instructor Manual is the reference text used in class. ANEW CPR Services confirms certification details and issuing information at registration. No affiliation with a certifying organization is claimed here.",
    isBooklet: true,
  },
];

const postSeed = [
  { slug: "what-to-expect-first-cpr-class", title: "What to Expect at Your First CPR Class", excerpt: "Nervous about your first training session? Here's how a good class is paced, what you'll practice, and how to get the most from it.", category: "Training Information", image: IMGS.hero, content: "Walking into your first CPR class, most people feel a little nervous. That is completely normal — and a well-run class is designed for exactly that starting point.\n\nYou can expect a calm sequence: brief concepts first, then guided hands-on practice on training manikins, with an instructor giving feedback as you go. Questions are welcomed throughout, because understanding the 'why' behind each step helps the skills stick.\n\nBring comfortable clothing, a water bottle, and any questions about situations you care about — home, work, or coaching. You will leave knowing the steps, having practiced them, and with a clearer sense of how to act and call for help in an emergency." },
  { slug: "recognize-cardiac-emergency", title: "How to Recognize a Cardiac Emergency", excerpt: "The first minutes matter. Learn the cues that tell you someone needs immediate help and an emergency call.", category: "CPR Education", image: IMGS.hands, content: "In an emergency, recognition is the first skill. If an adult collapses and is unresponsive and not breathing normally, treat it as time-critical: call emergency services immediately and begin CPR if you have been trained to do so.\n\nAbnormal breathing — including occasional gasps — is not normal breathing. When in doubt, act: call for help, send someone for an AED if one is nearby, and start compressions.\n\nTraining turns this knowledge into muscle memory, so recognition becomes faster and calmer when it counts." },
  { slug: "first-aid-kit-essentials", title: "First Aid Kit Essentials for Home and Work", excerpt: "A practical checklist for assembling a kit you'll actually be able to use under pressure.", category: "First Aid Awareness", image: IMGS.clinical, content: "A good kit is organized, in date, and in a place everyone knows. Start with adhesive bandages in several sizes, sterile gauze and dressings, adhesive tape, antiseptic wipes, disposable gloves, tweezers, scissors, and a CPR face shield if your household is trained.\n\nAdd a list of emergency contacts, allergies, and medications, and check expiry dates twice a year. Keep a smaller travel version in your car or bag.\n\nMost importantly: know how to use what you pack. A short awareness session can turn supplies into confidence." },
  { slug: "family-emergency-plan", title: "Building a Family Emergency Plan in One Evening", excerpt: "Contacts, meeting points, and who does what — a simple plan every household can finish tonight.", category: "Safety Preparation", image: IMGS.women, content: "Start with people: an out-of-area contact everyone can call, and a meeting point near home plus one farther away. Write down who calls emergency services, who gathers medication and documents, and who checks on neighbors.\n\nPractice it. A ten-minute walk-through twice a year beats a perfect plan nobody has rehearsed.\n\nANEW group sessions can help community and faith groups build similar readiness together." },
];

let seeded = false;
export async function ensureSeed() {
  if (seeded) return;
  seeded = true;
  try {
    const existingCourses = await db.select({ id: courses.id }).from(courses).limit(1);
    if (existingCourses.length === 0) {
      for (const c of courseSeed) {
        const [row] = await db.insert(courses).values({ ...c, objectives: c.objectives, published: true, isSample: true }).returning();
        const offsets = [7, 14, 21];
        for (let i = 0; i < offsets.length; i++) {
          await db.insert(classSessions).values({
            courseId: row.id, date: d(offsets[i] + (c.slug.length % 3)), startTime: i === 1 ? "13:00" : "09:00", endTime: i === 1 ? "16:30" : "12:30",
            seatsTotal: c.capacity, seatsBooked: i === 0 ? 3 : 0, location: "Training location confirmed at registration · Nashville, TN area",
          });
        }
      }
    }
    const flagshipEx = await db.select({ id: courses.id }).from(courses).where(eq(courses.slug, "bls-provider-certification")).limit(1);
    if (!flagshipEx.length) {
      for (const c of flagshipCourses) {
        const { isBooklet, ...rest } = c as any;
        const [row] = await db.insert(courses).values({ ...rest, objectives: c.objectives, published: true, isSample: false }).returning();
        for (let i = 0; i < 3; i++) {
          await db.insert(classSessions).values({
            courseId: row.id, date: d(4 + i * 7), startTime: i === 1 ? "13:00" : "09:00", endTime: i === 1 ? "17:00" : "13:00",
            seatsTotal: c.capacity, seatsBooked: [4, 1, 0][i], location: "Nashville, TN · exact training location confirmed at registration",
          });
        }
      }
    }
    const bookletEx = await db.select({ id: resources.id }).from(resources).limit(1);
    if (!bookletEx.length) {
      await db.insert(resources).values([
        { slug: "bls-provider-manual", title: "BLS Provider Manual", description: "The reference manual used in the BLS Provider course, covering high-quality CPR, team response, AED use, and adult, child, and infant emergency care.", image: BRAND.bls, type: "Course Booklet", priceCents: 0, availability: "Provided with BLS Provider registration", sortOrder: 0 },
        { slug: "heartsaver-instructor-manual", title: "Heartsaver Manual — First Aid, CPR, AED", description: "Course reference for Heartsaver training: first aid basics, CPR, AED use, and choking relief for adults, children, and infants.", image: BRAND.heartsavers, type: "Course Booklet", priceCents: 0, availability: "Provided with Heartsaver registration", sortOrder: 1 },
      ]);
    }
    const tplEx = await db.select({ id: emailTemplates.id }).from(emailTemplates).limit(1);
    if (!tplEx.length) {
      await db.insert(emailTemplates).values([
        { key: "registration_received", name: "Registration Request Received", audience: "student", subject: "We received your ANEW registration ({{reference}})", body: "Hi {{firstName}},\n\nThank you for registering for {{course}} on {{date}} at {{time}}. Your reference is {{reference}} and your registration is pending confirmation.\n\nANEW CPR Services" },
        { key: "booking_confirmed", name: "Booking Confirmed", audience: "student", subject: "Your ANEW booking is confirmed — {{reference}}", body: "Hi {{firstName}},\n\nYour seat for {{course}} on {{date}} is confirmed. We look forward to training with you.\n\nANEW CPR Services" },
        { key: "payment_receipt", name: "Payment Receipt", audience: "student", subject: "Receipt for {{reference}}", body: "Hi {{firstName}},\n\nThis confirms your payment of {{total}} for {{course}}. Reference: {{reference}}.\n\nANEW CPR Services" },
        { key: "class_reminder", name: "Class Reminder", audience: "student", subject: "Reminder: {{course}} on {{date}}", body: "Hi {{firstName}},\n\nA reminder about {{course}} on {{date}} at {{time}}.\n\nANEW CPR Services" },
        { key: "cancellation_update", name: "Cancellation / Reschedule Update", audience: "student", subject: "Update to your booking {{reference}}", body: "Hi {{firstName}},\n\nWe have received your request regarding {{reference}}. The ANEW team will follow up with confirmed details.\n\nANEW CPR Services" },
        { key: "admin_new_booking", name: "Admin — New Booking", audience: "admin", subject: "New registration: {{course}} — {{reference}}", body: "A new registration was submitted by {{firstName}} for {{course}} on {{date}}. Review it in the admin dashboard." },
        { key: "admin_new_inquiry", name: "Admin — New Inquiry", audience: "admin", subject: "New inquiry from {{firstName}}", body: "A new inquiry has been submitted through the website. Review it in the admin dashboard." },
      ]);
    }
    const existingPosts = await db.select({ id: posts.id }).from(posts).limit(1);
    if (existingPosts.length === 0) for (const p of postSeed) await db.insert(posts).values({ ...p, published: true });
    const existingT = await db.select({ id: testimonials.id }).from(testimonials).limit(1);
    if (existingT.length === 0) {
      await db.insert(testimonials).values([
        { name: "Placeholder — Student Name", role: "Placeholder testimonial", quote: "This is clearly marked placeholder content. Replace it in the admin dashboard with a verified student review before publishing it as a testimonial.", isPlaceholder: true },
        { name: "Placeholder — Team Member", role: "Placeholder testimonial", quote: "Placeholder text for layout purposes. ANEW will replace this with a real, permissioned review from a training participant.", isPlaceholder: true },
        { name: "Placeholder — Parent Learner", role: "Placeholder testimonial", quote: "Placeholder text for layout purposes. Publish only verified reviews supplied by ANEW students.", isPlaceholder: true },
      ]);
    }
    const existingF = await db.select({ id: faqs.id }).from(faqs).limit(1);
    if (existingF.length === 0) {
      const f = [
        ["What training programs are available?", "Browse the Training Programs page for current sample listings and open class dates. Each course page shows format, duration, price, and available sessions. Final curriculum details are confirmed by ANEW at registration."],
        ["How do I register for a class?", "Choose a course, pick an available date and time, and complete the booking form. You will receive a booking reference instantly. Because online payment is not yet configured, registrations are held as pending confirmation by the ANEW team."],
        ["What should I bring?", "Wear comfortable clothing that allows you to kneel and practice on the floor. Bring a water bottle and any questions. Any required materials will be confirmed in your registration follow-up."],
        ["How do I receive course information?", "After you submit a booking you will see a confirmation screen with your reference number. The ANEW team will follow up by email with location and preparation details."],
        ["Can organizations request group training?", "Yes. Use the Group Training page to tell us your organization, group size, preferred date, and goals. The team will reply to arrange a tailored session."],
        ["How do I contact the training team?", "Use the Contact page form or the email shown in the footer. We aim to reply to every inquiry personally."],
      ];
      for (let i = 0; i < f.length; i++) await db.insert(faqs).values({ question: f[i][0], answer: f[i][1], sortOrder: i });
    }
    const defaultSettings: Record<string, string> = {
      announcement: "Registration is open for upcoming classes in the Nashville area — book your seat today.",
      announcementEnabled: "true",
      businessName: "ANEW CPR Services",
      email: "hello@anewcprservices.com",
      phone: "Via contact form — we reply personally",
      location: "Nashville, Tennessee area · exact training location confirmed at registration",
      hours: "Class times vary by session · inquiries answered by email",
      taxRate: "0.0975",
      currency: "USD",
      paymentMode: "registration_request",
      defaultCapacity: "12",
      bookingCutoffHours: "24",
      instructorName: "Ruth",
      instructorTitle: "Founder & Lead Instructor",
      instructorBio: "Ruth founded ANEW CPR Services to make practical, confidence-building safety education accessible to families, workplaces, and community groups. This biography is editable placeholder content — replace it in the dashboard with Ruth's verified biography, qualifications, and credentials before publication.",
      instructorCreds: "Credentials to be listed here once verified by ANEW. No certification body affiliation is claimed on this placeholder profile.",
      logoUrl: "/brand/anew-mark.png",
      brandBlue: "#B4C9E0",
      brandNavy: "#292F58",
      brandPink: "#E65B91",
      brandLavender: "#7E819D",
      brandBg: "#F4F6FA",
      headingFont: "Playfair Display",
      bodyFont: "Inter",
      categories: "CPR & AED,First Aid,Healthcare Providers,Workplace Safety,Family & Community",
      navItems: JSON.stringify([
        { label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "Training Programs", href: "/training" },
        { label: "Class Schedule", href: "/class-schedule" }, { label: "Group Training", href: "/group-training" },
        { label: "Resources", href: "/resources" }, { label: "Contact", href: "/contact" },
      ]),
      siteTitle: "ANEW CPR Services — CPR, First Aid & Safety Education in Nashville, TN",
      metaDesc: "Professional CPR, first aid, and safety education for individuals, families, and organizations in the Nashville area. Explore classes and book training with ANEW CPR Services.",
    };
    for (const [k, v] of Object.entries(defaultSettings)) {
      const ex = await db.select().from(settings).where(eq(settings.key, k)).limit(1);
      if (!ex.length) await db.insert(settings).values({ key: k, value: v });
    }
    const adminEx = await db.select().from(users).where(eq(users.email, "admin@anewcprservices.com")).limit(1);
    if (!adminEx.length) await db.insert(users).values({ name: "ANEW Administrator", email: "admin@anewcprservices.com", passwordHash: hashPassword("Admin123!"), role: "admin" });
    const stuEx = await db.select().from(users).where(eq(users.email, "student@anewcprservices.com")).limit(1);
    if (!stuEx.length) await db.insert(users).values({ name: "Demo Student", email: "student@anewcprservices.com", passwordHash: hashPassword("Student123!"), role: "student", phone: "(615) 555-0100" });
    const staffEx = await db.select().from(users).where(eq(users.email, "staff@anewcprservices.com")).limit(1);
    if (!staffEx.length) await db.insert(users).values({ name: "ANEW Staff", email: "staff@anewcprservices.com", passwordHash: hashPassword("Staff123!"), role: "staff" });
    const mediaEx = await db.select({ id: mediaAssets.id }).from(mediaAssets).limit(1);
    if (!mediaEx.length) {
      const m = [[IMGS.hero, "CPR instructor teaching adult student", "Hero"], [IMGS.hands, "Hands practicing CPR on manikin", "Courses"], [IMGS.infant, "Infant CPR training demonstration", "Courses"], [IMGS.group, "Group skills training session", "Group Training"], [IMGS.clinical, "Clinical skills practice with manikin", "About"]];
      for (const [url, alt, folder] of m) await db.insert(mediaAssets).values({ name: alt + ".jpg", url, alt, folder });
    }
    const pageEx = await db.select({ id: pages.id }).from(pages).limit(1);
    if (!pageEx.length) {
      await db.insert(pages).values({ slug: "home", title: "Homepage", published: true, sections: [
        { type: "hero", heading: "Be Prepared. Make Every Second Count.", body: "Build the knowledge and confidence to respond when it matters most." },
        { type: "cta", heading: "Your Next Step Toward Being Prepared Starts Here.", body: "Explore classes or talk to our team about training for your group." },
      ]});
      await db.insert(pages).values({ slug: "about", title: "About", published: true, sections: [{ type: "richtext", heading: "About ANEW", body: "Editable page content managed in the Page Builder." }] });
    }
  } catch (e) {
    console.error("ensureSeed failed", e);
  }
}
export async function getSettings(): Promise<Record<string, string>> {
  await ensureSeed();
  const rows = await db.select().from(settings);
  const out: Record<string, string> = {};
  for (const r of rows) out[r.key] = r.value;
  return out;
}
