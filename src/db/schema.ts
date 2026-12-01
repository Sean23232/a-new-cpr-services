import { pgTable, uuid, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role").notNull().default("student"), // admin | student
  phone: text("phone").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  category: text("category").notNull().default("CPR & AED"),
  shortDesc: text("short_desc").notNull().default(""),
  overview: text("overview").notNull().default(""),
  whoShouldAttend: text("who_should_attend").notNull().default(""),
  objectives: jsonb("objectives").$type<string[]>().notNull().default([]),
  format: text("format").notNull().default("In-Person"),
  duration: text("duration").notNull().default("3 hours"),
  priceCents: integer("price_cents").notNull().default(7500),
  image: text("image").notNull().default(""),
  capacity: integer("capacity").notNull().default(12),
  prerequisites: text("prerequisites").notNull().default("None — all learners welcome."),
  certificationNote: text("certification_note").notNull().default("Certification details will be confirmed by ANEW CPR Services at registration. No affiliation is claimed here."),
  published: boolean("published").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  isSample: boolean("is_sample").notNull().default(true),
  seoTitle: text("seo_title").default(""),
  seoDesc: text("seo_desc").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const classSessions = pgTable("class_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  courseId: uuid("course_id").notNull().references(() => courses.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // YYYY-MM-DD
  startTime: text("start_time").notNull().default("09:00"),
  endTime: text("end_time").notNull().default("12:00"),
  seatsTotal: integer("seats_total").notNull().default(12),
  seatsBooked: integer("seats_booked").notNull().default(0),
  location: text("location").notNull().default("Training location confirmed at registration · Nashville, TN area"),
  status: text("status").notNull().default("open"), // open | cancelled | full
  bookingDeadline: text("booking_deadline").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const bookings = pgTable("bookings", {
  id: uuid("id").primaryKey().defaultRandom(),
  ref: text("ref").notNull().unique(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  courseId: uuid("course_id").references(() => courses.id, { onDelete: "set null" }),
  sessionId: uuid("session_id").references(() => classSessions.id, { onDelete: "set null" }),
  studentName: text("student_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  attendees: integer("attendees").notNull().default(1),
  attendeeNames: text("attendee_names").default(""),
  status: text("status").notNull().default("pending"), // pending|confirmed|cancelled|reschedule_requested|completed
  paymentStatus: text("payment_status").notNull().default("pending"), // pending|paid|test_mode|waived
  paymentMode: text("payment_mode").notNull().default("registration_request"), // registration_request|stripe_test|stripe_live
  totalCents: integer("total_cents").notNull().default(0),
  taxCents: integer("tax_cents").notNull().default(0),
  notes: text("notes").default(""),
  internalNotes: text("internal_notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const orders = pgTable("orders", {
  id: uuid("id").primaryKey().defaultRandom(),
  bookingRef: text("booking_ref").notNull(),
  email: text("email").notNull(),
  subtotalCents: integer("subtotal_cents").notNull().default(0),
  taxCents: integer("tax_cents").notNull().default(0),
  totalCents: integer("total_cents").notNull().default(0),
  status: text("status").notNull().default("pending_confirmation"),
  paymentMode: text("payment_mode").notNull().default("registration_request"),
  itemsJson: jsonb("items_json").$type<any[]>().notNull().default([]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const posts = pgTable("blog_posts", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull().default(""),
  content: text("content").notNull().default(""),
  category: text("category").notNull().default("CPR Education"),
  author: text("author").notNull().default("ANEW CPR Services"),
  image: text("image").notNull().default(""),
  published: boolean("published").notNull().default(true),
  seoTitle: text("seo_title").default(""),
  seoDesc: text("seo_desc").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const testimonials = pgTable("testimonials", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  role: text("role").notNull().default("Student"),
  quote: text("quote").notNull(),
  rating: integer("rating").notNull().default(5),
  published: boolean("published").notNull().default(true),
  isPlaceholder: boolean("is_placeholder").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const faqs = pgTable("faqs", {
  id: uuid("id").primaryKey().defaultRandom(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
});

export const inquiries = pgTable("inquiries", {
  id: uuid("id").primaryKey().defaultRandom(),
  type: text("type").notNull().default("contact"), // contact|group
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").default(""),
  subject: text("subject").default(""),
  organization: text("organization").default(""),
  attendees: integer("attendees").default(0),
  preferredDate: text("preferred_date").default(""),
  message: text("message").notNull().default(""),
  status: text("status").notNull().default("new"), // new|reviewed|replied|closed
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const pages = pgTable("pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  sections: jsonb("sections").$type<any[]>().notNull().default([]),
  published: boolean("published").notNull().default(true),
  seoTitle: text("seo_title").default(""),
  seoDesc: text("seo_desc").default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const settings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  url: text("url").notNull(),
  alt: text("alt").default(""),
  folder: text("folder").notNull().default("General"),
  kind: text("kind").notNull().default("image"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  actor: text("actor").notNull().default("system"),
  action: text("action").notNull(),
  detail: text("detail").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const resources = pgTable("resources", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  image: text("image").notNull().default(""),
  type: text("type").notNull().default("Booklet"),
  priceCents: integer("price_cents").notNull().default(0),
  availability: text("availability").notNull().default("Included with course"),
  fileUrl: text("file_url").default(""),
  published: boolean("published").notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const emailTemplates = pgTable("email_templates", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  name: text("name").notNull(),
  audience: text("audience").notNull().default("student"),
  subject: text("subject").notNull().default(""),
  body: text("body").notNull().default(""),
  enabled: boolean("enabled").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const notifications = pgTable("notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  kind: text("kind").notNull().default("system"),
  title: text("title").notNull(),
  body: text("body").default(""),
  link: text("link").default(""),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
