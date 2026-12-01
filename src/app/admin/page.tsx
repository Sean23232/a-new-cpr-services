"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  HeartPulse, LayoutDashboard, BookOpen, CalendarDays, TicketCheck, Users, Inbox, Newspaper, MessageSquareQuote,
  LayoutTemplate, Image as ImageIcon, Settings, HelpCircle, LogOut, Plus, Pencil, Trash2, Copy, X, Check,
  TrendingUp, GraduationCap, Clock, Download, ExternalLink, Eye, ChevronUp, ChevronDown, ShieldCheck, Globe,
  Tag, CreditCard, Receipt, Compass, Search as SearchIcon, Scale, Mail, Bell, Palette, UserCog, KeyRound, DollarSign, FileText
} from "lucide-react";
import { money } from "@/lib/utils";
import { inputCls, labelCls } from "@/components/ui";

const NAV = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "pages", label: "Website Pages", icon: FileText },
  { id: "builder", label: "Page Builder", icon: LayoutTemplate },
  { id: "courses", label: "Courses", icon: BookOpen },
  { id: "categories", label: "Course Categories", icon: Tag },
  { id: "schedules", label: "Class Schedule", icon: CalendarDays },
  { id: "bookings", label: "Bookings", icon: TicketCheck },
  { id: "students", label: "Students", icon: Users },
  { id: "orders", label: "Orders", icon: Receipt },
  { id: "payments", label: "Payments", icon: CreditCard },
  { id: "inquiries", label: "Group & Contact Inquiries", icon: Inbox },
  { id: "resources", label: "Booklets & Resources", icon: BookOpen },
  { id: "posts", label: "Blog & Resources", icon: Newspaper },
  { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
  { id: "faqs", label: "FAQs", icon: HelpCircle },
  { id: "media", label: "Media Library", icon: ImageIcon },
  { id: "navigation", label: "Navigation Menus", icon: Compass },
  { id: "seo", label: "SEO Manager", icon: SearchIcon },
  { id: "legal", label: "Legal Pages", icon: Scale },
  { id: "templates", label: "Email Templates", icon: Mail },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "staff", label: "Staff & Permissions", icon: UserCog },
  { id: "branding", label: "Branding", icon: Palette },
  { id: "settings", label: "Website Settings", icon: Settings },
  { id: "security", label: "Account & Security", icon: KeyRound },
];

async function cms(entity: string, action: string, data?: any, id?: string) {
  const res = await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity, action, data, id }) });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(d.error || "Request failed");
  return d;
}
async function getRows(entity: string) {
  const res = await fetch(`/api/cms?entity=${entity}`);
  const d = await res.json().catch(() => ({}));
  return d.rows || d.students || [];
}

function Modal({ title, children, onClose }: { title: string; children: any; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm overflow-y-auto p-4" onClick={onClose}>
      <div className="bg-white rounded-[22px] max-w-2xl mx-auto my-8 p-7 shadow-2xl fade-up" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-5"><h2 className="font-display text-xl text-navy">{title}</h2><button onClick={onClose} className="w-9 h-9 rounded-full bg-mist grid place-items-center hover:bg-softred hover:text-crimson"><X size={18} /></button></div>
        {children}
      </div>
    </div>
  );
}
const F = ({ label, children }: any) => <div><label className={labelCls}>{label}</label>{children}</div>;
const chk = "w-4 h-4 accent-[#C92F3A] mt-0.5";

export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [section, setSection] = useState("overview");
  const [data, setData] = useState<Record<string, any[]>>({ courses: [], sessions: [], posts: [], testimonials: [], faqs: [], inquiries: [], pages: [], media: [], students: [] });
  const [stats, setStats] = useState<any>(null);
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState<string | null>(null);
  const [editing, setEditing] = useState<any>(null);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({});
  const [bookings, setBookings] = useState<any[]>([]);
  const [bookingFilter, setBookingFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [pageEdit, setPageEdit] = useState<any>(null);
  const [staff, setStaff] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [sessionUser, setSessionUser] = useState<any>(null);

  const loadAll = useCallback(async () => {
    const [courses, sessions, posts, testimonials, faqs, inquiries, pages, media, students, statsRes, bookingsRes, settingsRes, resourcesRes, templatesRes, staffRes, meRes] = await Promise.all([
      getRows("courses"), getRows("sessions"), getRows("posts"), getRows("testimonials"), getRows("faqs"), getRows("inquiries"), getRows("pages"), getRows("media"), getRows("students"),
      fetch("/api/cms?entity=stats").then(r => r.json()).catch(() => ({})),
      fetch("/api/bookings").then(r => r.json()).catch(() => ({})),
      fetch("/api/cms?entity=settings").then(r => r.json()).catch(() => ({})),
      getRows("resources"), getRows("templates"),
      fetch("/api/staff").then(r => r.json()).catch(() => ({})),
      fetch("/api/auth").then(r => r.json()).catch(() => ({})),
    ]);
    setData({ courses, sessions, posts, testimonials, faqs, inquiries, pages, media, students });
    setStats(statsRes); setBookings(bookingsRes.bookings || []);
    setResources(resourcesRes || []); setTemplates(templatesRes || []); setStaff(staffRes.staff || []); setSessionUser(meRes.user || null);
    setSettingsForm(prev => ({ ...settingsRes.settings, ...prev }));
  }, []);

  useEffect(() => {
    fetch("/api/auth").then(r => r.json()).then(async d => {
      if (!d.user || !["admin", "staff"].includes(d.user.role)) { router.push("/admin/login"); return; }
      setUser(d.user); setLoading(false); await loadAll();
    }).catch(() => router.push("/admin/login"));
  }, []);

  function notify(msg: string) { setToast(msg); setTimeout(() => setToast(""), 3500); }
  async function doCms(entity: string, action: string, payload?: any, id?: string, after?: string) {
    try { await cms(entity, action, payload, id); notify(after || "Saved successfully."); setModal(null); setEditing(null); await loadAll(); }
    catch (e: any) { alert(e.message); }
  }
  async function logout() { await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }) }); router.push("/"); }

  const newInqCount = data.inquiries.filter((i: any) => i.status === "new").length;

  if (loading) return <div className="min-h-screen bg-mist grid place-items-center font-medium text-slate2">Loading admin dashboard…</div>;
  if (!user) return null;

  return (
    <div className="bg-mist min-h-screen lg:flex">
      {/* SIDEBAR */}
      <aside className="lg:w-[260px] shrink-0 bg-deep text-white lg:min-h-screen lg:sticky lg:top-0 lg:h-screen flex flex-col">
        <div className="p-5 flex items-center gap-3 border-b border-white/10">
          <span className="w-10 h-10 rounded-xl bg-white/10 grid place-items-center relative overflow-hidden"><HeartPulse size={20} /><span className="absolute bottom-0 left-0 right-0 h-1 bg-crimson" /></span>
          <div><p className="font-display leading-none">ANEW Admin</p><p className="text-[11px] text-slate-400 mt-1">CPR Services Dashboard</p></div>
        </div>
        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar flex-1">
          {NAV.map(n => (
            <button key={n.id} onClick={() => setSection(n.id)} className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${section === n.id ? "bg-crimson text-white shadow" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <n.icon size={17} />{n.label}
              {n.id === "inquiries" && newInqCount > 0 && <span className="ml-auto bg-white text-crimson text-[11px] font-bold px-2 py-0.5 rounded-full">{newInqCount}</span>}
              {n.id === "bookings" && stats?.stats?.pending > 0 && <span className="ml-auto bg-amber-400 text-navy text-[11px] font-bold px-2 py-0.5 rounded-full">{stats.stats.pending}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-white/10 hidden lg:block">
          <p className="text-xs text-slate-400 truncate">{user.name}<br />{user.email}</p>
          <div className="flex gap-2 mt-3">
            <Link href="/" className="flex-1 text-center text-xs font-bold bg-white/10 hover:bg-white/20 py-2.5 rounded-full">View Site</Link>
            <button onClick={logout} className="flex-1 text-xs font-bold bg-crimson hover:bg-crimson-dark py-2.5 rounded-full inline-flex items-center justify-center gap-1"><LogOut size={13} />Sign Out</button>
          </div>
        </div>
      </aside>

      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-sky/60 px-4 sm:px-7 py-4 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl text-navy capitalize">{NAV.find(n => n.id === section)?.label}</h1>
            <p className="text-xs text-slate2 hidden sm:block">Changes here appear on the public website immediately after saving.</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-bold border border-sky/60 bg-white px-4 py-2.5 rounded-full hover:border-crimson hover:text-crimson"><Globe size={15} />Public Site</Link>
            <button onClick={() => loadAll().then(() => notify("Data refreshed."))} className="text-sm font-bold bg-navy text-white px-4 py-2.5 rounded-full hover:bg-deep">Refresh</button>
            <button onClick={logout} className="lg:hidden text-sm font-bold bg-crimson text-white px-4 py-2.5 rounded-full">Sign Out</button>
          </div>
        </header>

        <div className="p-4 sm:p-7 max-w-[1200px] mx-auto">
          {section === "overview" && <Overview stats={stats} bookings={bookings} courses={data.courses} go={setSection} />}
          {section === "categories" && <CategoriesSection form={settingsForm} set={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "Categories saved.")} resources={resources} courses={data.courses} />}
          {section === "courses" && <CoursesSection rows={data.courses} search={search} setSearch={setSearch} onNew={() => { setEditing({ category: "CPR & AED", format: "In-Person", duration: "3 hours", price: "75", capacity: 12, published: true, isSample: true, objectives: "", image: "https://images.pexels.com/photos/33317473/pexels-photo-33317473.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" }); setModal("course"); }} onEdit={(r: any) => { setEditing({ ...r, price: (r.priceCents / 100).toFixed(2), objectives: (r.objectives || []).join("\n") }); setModal("course"); }} onDelete={(id: string) => confirm("Delete this course? Its sessions and bookings links will be affected.") && doCms("courses", "delete", null, id, "Course deleted.")} onDup={(id: string) => doCms("courses", "duplicate", null, id, "Course duplicated as unpublished draft.")} />}
          {section === "schedules" && <SchedulesSection rows={data.sessions} courses={data.courses} onNew={() => { setEditing({ courseId: data.courses[0]?.id || "", date: new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10), startTime: "09:00", endTime: "12:00", seatsTotal: 12, seatsBooked: 0, status: "open", location: "Training location confirmed at registration · Nashville, TN area" }); setModal("session"); }} onEdit={(r: any) => { setEditing(r); setModal("session"); }} onDelete={(id: string) => confirm("Delete this class session?") && doCms("sessions", "delete", null, id, "Session deleted.")} />}
          {section === "bookings" && <BookingsSection rows={bookings} filter={bookingFilter} setFilter={setBookingFilter} reload={loadAll} notify={notify} />}
          {section === "students" && <StudentsSection rows={data.students} bookings={bookings} />}
          {section === "inquiries" && <InquiriesSection rows={data.inquiries} reload={loadAll} notify={notify} doCms={doCms} />}
          {section === "posts" && <PostsSection rows={data.posts} onNew={() => { setEditing({ category: "CPR Education", author: "ANEW CPR Services", published: true, content: "", image: "https://images.pexels.com/photos/28271058/pexels-photo-28271058.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200" }); setModal("post"); }} onEdit={(r: any) => { setEditing(r); setModal("post"); }} onDelete={(id: string) => confirm("Delete this article?") && doCms("posts", "delete", null, id, "Article deleted.")} onDup={(id: string) => doCms("posts", "duplicate", null, id, "Article duplicated as draft.")} />}
          {section === "testimonials" && <TestimonialsSection rows={data.testimonials} onNew={() => { setEditing({ rating: 5, published: true, isPlaceholder: true, quote: "" }); setModal("testimonial"); }} onEdit={(r: any) => { setEditing(r); setModal("testimonial"); }} onDelete={(id: string) => confirm("Delete this testimonial?") && doCms("testimonials", "delete", null, id, "Deleted.")} />}
          {section === "faqs" && <FaqSection rows={data.faqs} onNew={() => { setEditing({ sortOrder: data.faqs.length, published: true }); setModal("faq"); }} onEdit={(r: any) => { setEditing(r); setModal("faq"); }} onDelete={(id: string) => confirm("Delete this FAQ?") && doCms("faqs", "delete", null, id, "FAQ deleted.")} />}
          {section === "pages" && <WebPagesSection rows={data.pages} goBuilder={(pg: any) => { setPageEdit({ ...pg, sections: pg.sections || [] }); setSection("builder"); }} create={(payload: any) => doCms("pages", "create", payload, undefined, "Page created as draft.")} update={(id: string, payload: any, msg: string) => doCms("pages", "update", payload, id, msg)} remove={(id: string) => confirm("Delete this page?") && doCms("pages", "delete", null, id, "Page deleted.")} dup={(id: string) => doCms("pages", "duplicate", null, id, "Page duplicated as draft.")} />}
          {section === "builder" && <PagesSection rows={data.pages} pageEdit={pageEdit} setPageEdit={setPageEdit} reload={loadAll} notify={notify} doCms={doCms} />}
          {section === "orders" && <OrdersSection orders={stats?.orders || []} />}
          {section === "payments" && <PaymentsSection bookings={bookings} stats={stats} />}
          {section === "resources" && <ResourcesSection rows={resources} onNew={() => { setEditing({ type: "Course Booklet", availability: "Provided with course registration", price: 0, published: true, image: "/brand/bls-cover.jpg" }); setModal("resource"); }} onEdit={(r: any) => { setEditing({ ...r, price: ((r.priceCents || 0) / 100).toFixed(2) }); setModal("resource"); }} onDelete={(id: string) => confirm("Delete this resource?") && doCms("resources", "delete", null, id, "Resource deleted.")} />}
          {section === "navigation" && <NavigationSection form={settingsForm} set={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "Navigation saved.")} />}
          {section === "seo" && <SeoSection form={settingsForm} set={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "SEO settings saved.")} />}
          {section === "legal" && <LegalSection form={settingsForm} set={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "Legal content saved — live on the public pages.")} />}
          {section === "templates" && <TemplatesSection rows={templates} form={settingsForm} set={setSettingsForm} saveSettings={() => doCms("settings", "save", settingsForm, undefined, "Email delivery settings saved.")} onNew={() => { setEditing({ audience: "student", enabled: true }); setModal("template"); }} onEdit={(r: any) => { setEditing(r); setModal("template"); }} onDelete={(id: string) => confirm("Delete this template?") && doCms("templates", "delete", null, id, "Template deleted.")} />}
          {section === "notifications" && <NotificationsSection rows={stats?.notifications || []} reload={loadAll} notify={notify} />}
          {section === "staff" && <StaffSection rows={staff} me={user} reload={loadAll} notify={notify} />}
          {section === "branding" && <BrandingSection form={settingsForm} set={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "Branding saved — applied across the site.")} />}
          {section === "security" && <SecuritySection user={sessionUser || user} />}
          {section === "media" && <MediaSection rows={data.media} reload={loadAll} notify={notify} doCms={doCms} setEditing={setEditing} setModal={setModal} />}
          {section === "settings" && <SettingsSection form={settingsForm} setForm={setSettingsForm} save={() => doCms("settings", "save", settingsForm, undefined, "Settings saved — live across the site.")} audit={stats?.logs || []} />}
        </div>
      </div>

      {toast && <div className="fixed bottom-5 right-5 z-[60] bg-navy text-white font-semibold text-sm px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-2 fade-up"><Check size={17} className="text-emerald-300" />{toast}</div>}

      {modal === "course" && <Modal title={editing?.id ? "Edit Course" : "Create Course"} onClose={() => setModal(null)}><CourseForm v={editing} set={setEditing} save={() => doCms("courses", editing?.id ? "update" : "create", editing, editing?.id)} /></Modal>}
      {modal === "session" && <Modal title={editing?.id ? "Edit Class Session" : "Create Class Session"} onClose={() => setModal(null)}><SessionForm v={editing} set={setEditing} courses={data.courses} save={() => doCms("sessions", editing?.id ? "update" : "create", editing, editing?.id)} /></Modal>}
      {modal === "post" && <Modal title={editing?.id ? "Edit Article" : "Create Article"} onClose={() => setModal(null)}><PostForm v={editing} set={setEditing} save={() => doCms("posts", editing?.id ? "update" : "create", editing, editing?.id)} /></Modal>}
      {modal === "testimonial" && <Modal title={editing?.id ? "Edit Testimonial" : "Add Testimonial"} onClose={() => setModal(null)}><TestimonialForm v={editing} set={setEditing} save={() => doCms("testimonials", editing?.id ? "update" : "create", editing, editing?.id)} /></Modal>}
      {modal === "faq" && <Modal title={editing?.id ? "Edit FAQ" : "Add FAQ"} onClose={() => setModal(null)}><FaqForm v={editing} set={setEditing} save={() => doCms("faqs", editing?.id ? "update" : "create", editing, editing?.id)} /></Modal>}
      {modal === "media" && <Modal title="Add Media Asset" onClose={() => setModal(null)}><MediaForm v={editing} set={setEditing} save={() => doCms("media", "create", editing, undefined, "Media added.")} /></Modal>}
      {modal === "resource" && <Modal title={editing?.id ? "Edit Booklet / Resource" : "Add Booklet / Resource"} onClose={() => setModal(null)}><ResourceForm v={editing} set={setEditing} save={() => doCms("resources", editing?.id ? "update" : "create", editing, editing?.id, "Resource saved.")} /></Modal>}
      {modal === "template" && <Modal title={editing?.id ? "Edit Email Template" : "Create Email Template"} onClose={() => setModal(null)}><TemplateForm v={editing} set={setEditing} save={() => doCms("templates", editing?.id ? "update" : "create", editing, editing?.id, "Template saved.")} /></Modal>}
    </div>
  );
}

/* ---------- OVERVIEW ---------- */
function Overview({ stats, bookings, courses, go }: any) {
  const s = stats?.stats || { totalBookings: 0, upcomingClasses: 0, totalStudents: 0, publishedCourses: 0, pending: 0, newInquiries: 0 };
  const months: any[] = stats?.months || [];
  const maxM = Math.max(1, ...months.map((m: any) => m.count));
  const pop: any[] = stats?.coursePop || [];
  const maxP = Math.max(1, ...pop.map((p: any) => p.v));
  const cards = [
    { label: "Total Bookings", value: s.totalBookings, icon: TicketCheck, sub: `${s.pending} pending confirmation`, go: "bookings" },
    { label: "Upcoming Classes", value: s.upcomingClasses, icon: CalendarDays, sub: "Open sessions ahead", go: "schedules" },
    { label: "Students", value: s.totalStudents, icon: Users, sub: "Registered accounts", go: "students" },
    { label: "Published Courses", value: s.publishedCourses, icon: GraduationCap, sub: `${courses.length} total listings`, go: "courses" },
    { label: "Pending Registrations", value: s.pending, icon: Clock, sub: "Awaiting your confirmation", go: "bookings" },
    { label: "New Inquiries", value: s.newInquiries, icon: Inbox, sub: "Contact & group requests", go: "inquiries" },
    { label: "Confirmed Payments", value: s.paidBookings || 0, icon: CreditCard, sub: s.paidCents ? money(s.paidCents) + " verified" : "No verified payments yet", go: "payments" },
    { label: "Booklet / Resources", value: s.totalResources || "—", icon: BookOpen, sub: "Managed in resource library", go: "resources" },
  ];
  return (
    <div className="fade-up">
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map(c => (
          <button key={c.label} onClick={() => go(c.go)} className="text-left bg-white rounded-[22px] border border-sky/50 p-6 hover:shadow-lg hover:-translate-y-0.5 transition">
            <span className="w-11 h-11 rounded-2xl bg-softred text-crimson grid place-items-center"><c.icon size={21} /></span>
            <p className="font-display text-[32px] text-navy mt-3 leading-none">{c.value}</p>
            <p className="font-bold text-sm mt-1.5">{c.label}</p><p className="text-xs text-slate2 mt-0.5">{c.sub}</p>
          </button>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <div className="bg-white rounded-[22px] border border-sky/50 p-6">
          <h3 className="font-display text-navy flex items-center gap-2"><TrendingUp size={18} className="text-crimson" />Bookings — Last 6 Months</h3>
          <div className="flex items-end gap-3 h-44 mt-6 px-2">
            {months.map((m: any) => (
              <div key={m.label} className="flex-1 flex flex-col items-center gap-2">
                <span className="text-xs font-bold text-navy">{m.count}</span>
                <div className="w-full max-w-[44px] bg-gradient-to-t from-navy to-crimson rounded-t-lg transition-all" style={{ height: `${Math.max(6, (m.count / maxM) * 130)}px` }} />
                <span className="text-xs text-slate2 font-medium">{m.label}</span>
              </div>
            ))}
            {months.length === 0 && <p className="text-slate2 text-sm">No booking data yet.</p>}
          </div>
        </div>
        <div className="bg-white rounded-[22px] border border-sky/50 p-6">
          <h3 className="font-display text-navy">Most Popular Courses (attendees)</h3>
          <div className="space-y-3.5 mt-5">
            {pop.length === 0 && <p className="text-sm text-slate2">No bookings yet — popularity will appear as students register.</p>}
            {pop.map((p: any) => (
              <div key={p.name}><div className="flex justify-between text-sm gap-3"><span className="font-semibold truncate">{p.name}</span><span className="font-bold text-navy shrink-0">{p.v}</span></div>
                <div className="h-2.5 bg-mist rounded-full mt-1.5 overflow-hidden"><div className="h-full bg-crimson rounded-full" style={{ width: `${(p.v / maxP) * 100}%` }} /></div></div>
            ))}
          </div>
          <p className="text-xs text-slate2 mt-5 bg-mist rounded-xl px-3.5 py-2.5 leading-relaxed">Revenue is shown only when real payment data exists. Payments are not yet configured, so no revenue figures are displayed.</p>
        </div>
      </div>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6 mt-4">
        <h3 className="font-display text-navy mb-4">Recent Bookings</h3>
        {bookings.length === 0 ? <p className="text-sm text-slate2">No bookings yet. Share your training page link to start receiving registrations.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[640px]"><thead><tr className="text-left text-xs uppercase tracking-wide text-slate2 border-b border-sky/30">{["Reference", "Student", "Course", "Status", "Created"].map(h => <th key={h} className="py-2.5 pr-4">{h}</th>)}</tr></thead>
            <tbody>{bookings.slice(0, 6).map((b: any) => <tr key={b.id} className="border-b border-slate-50"><td className="py-3 pr-4 font-mono font-bold text-crimson">{b.ref}</td><td className="py-3 pr-4 font-semibold">{b.studentName}</td><td className="py-3 pr-4 text-slate2">{b.courseTitle}</td><td className="py-3 pr-4"><StatusPill v={b.status} /></td><td className="py-3 text-slate2">{new Date(b.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
        )}
      </div>
    </div>
  );
}
export function StatusPill({ v }: { v: string }) {
  const map: Record<string, string> = { pending: "bg-amber-100 text-amber-800", confirmed: "bg-emerald-100 text-emerald-800", cancelled: "bg-red-100 text-red-700", completed: "bg-slate-200 text-slate-700", new: "bg-blue-100 text-blue-800", reviewed: "bg-amber-100 text-amber-800", replied: "bg-emerald-100 text-emerald-800", closed: "bg-slate-200 text-slate-700", open: "bg-emerald-100 text-emerald-800", cancel_requested: "bg-amber-100 text-amber-800", reschedule_requested: "bg-blue-100 text-blue-800" };
  return <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap ${map[v] || "bg-slate-100 text-slate-700"}`}>{v.replace("_", " ")}</span>;
}

function RowActions({ onEdit, onDelete, onDup }: any) {
  return (
    <div className="flex gap-1 justify-end shrink-0">
      {onEdit && <button onClick={onEdit} title="Edit" className="w-8 h-8 rounded-lg bg-mist hover:bg-navy hover:text-white grid place-items-center transition"><Pencil size={14} /></button>}
      {onDup && <button onClick={onDup} title="Duplicate" className="w-8 h-8 rounded-lg bg-mist hover:bg-navy hover:text-white grid place-items-center transition"><Copy size={14} /></button>}
      {onDelete && <button onClick={onDelete} title="Delete" className="w-8 h-8 rounded-lg bg-mist hover:bg-crimson hover:text-white grid place-items-center transition"><Trash2 size={14} /></button>}
    </div>
  );
}
const AddBtn = ({ onClick, children }: any) => <button onClick={onClick} className="bg-crimson hover:bg-crimson-dark text-white font-bold text-sm px-5 py-2.5 rounded-full inline-flex items-center gap-1.5 shadow"><Plus size={16} />{children}</button>;
const Empty = ({ t }: any) => <div className="bg-white rounded-[22px] border border-sky/60 p-12 text-center text-slate2 text-sm">{t}</div>;

/* ---------- COURSES ---------- */
function CoursesSection({ rows, search, setSearch, onNew, onEdit, onDelete, onDup }: any) {
  const filtered = rows.filter((r: any) => `${r.title} ${r.category}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="fade-up">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses…" className={inputCls + " max-w-xs rounded-full"} />
        <AddBtn onClick={onNew}>New Course</AddBtn>
      </div>
      {filtered.length === 0 ? <Empty t="No courses yet. Create your first course — it will appear instantly on the public Training page." /> : (
        <div className="space-y-3">
          {filtered.map((r: any) => (
            <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-4 flex gap-4 items-center">
              <img src={r.image} alt={r.title} className="w-20 h-16 rounded-xl object-cover shrink-0 hidden sm:block" />
              <div className="flex-1 min-w-0">
                <p className="font-display font-semibold text-navy truncate">{r.title} {r.isSample && <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full ml-1 align-middle">SAMPLE</span>}</p>
                <p className="text-xs text-slate2 mt-0.5">{r.category} · {r.format} · {r.duration} · {money(r.priceCents)} · /{r.slug}</p>
                <p className="text-xs mt-1.5 flex gap-2 items-center flex-wrap"><span className={`font-bold px-2 py-0.5 rounded-full ${r.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{r.published ? "Published" : "Draft"}</span>{r.featured && <span className="font-bold px-2 py-0.5 rounded-full bg-softred text-crimson">Featured</span>}<Link href={`/training/${r.slug}`} className="text-crimson font-bold inline-flex items-center gap-1 hover:underline"><ExternalLink size={12} />Public page</Link></p>
              </div>
              <RowActions onEdit={() => onEdit(r)} onDup={() => onDup(r.id)} onDelete={() => onDelete(r.id)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function CourseForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Course Title *"><input required value={v.title || ""} onChange={e => s("title", e.target.value)} className={inputCls} placeholder="e.g. Adult CPR / AED" /></F>
        <F label="URL Slug"><input value={v.slug || ""} onChange={e => s("slug", e.target.value)} className={inputCls} placeholder="auto-generated if blank" /></F>
        <F label="Category"><select value={v.category || "CPR & AED"} onChange={e => s("category", e.target.value)} className={inputCls}>{["CPR & AED", "First Aid", "Workplace Safety", "Family & Community"].map(c => <option key={c}>{c}</option>)}</select></F>
        <F label="Delivery Format"><select value={v.format || "In-Person"} onChange={e => s("format", e.target.value)} className={inputCls}>{["In-Person", "Blended", "Group On-Site", "Online"].map(c => <option key={c}>{c}</option>)}</select></F>
        <F label="Duration"><input value={v.duration || ""} onChange={e => s("duration", e.target.value)} className={inputCls} placeholder="3 hours" /></F>
        <F label="Price (USD)"><input type="number" step="0.01" min="0" value={v.price ?? ""} onChange={e => s("price", e.target.value)} className={inputCls} /></F>
        <F label="Class Capacity"><input type="number" min="1" value={v.capacity || 12} onChange={e => s("capacity", e.target.value)} className={inputCls} /></F>
        <F label="Image URL"><input value={v.image || ""} onChange={e => s("image", e.target.value)} className={inputCls} placeholder="https://…" /></F>
      </div>
      {v.image && <img src={v.image} alt="" className="w-full h-36 object-cover rounded-xl" />}
      <F label="Short Description"><textarea rows={2} value={v.shortDesc || ""} onChange={e => s("shortDesc", e.target.value)} className={inputCls} /></F>
      <F label="Full Overview"><textarea rows={4} value={v.overview || ""} onChange={e => s("overview", e.target.value)} className={inputCls} /></F>
      <F label="Who Should Attend"><textarea rows={2} value={v.whoShouldAttend || ""} onChange={e => s("whoShouldAttend", e.target.value)} className={inputCls} /></F>
      <F label="Learning Objectives (one per line)"><textarea rows={4} value={typeof v.objectives === "string" ? v.objectives : (v.objectives || []).join("\n")} onChange={e => s("objectives", e.target.value)} className={inputCls} /></F>
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Prerequisites"><input value={v.prerequisites || ""} onChange={e => s("prerequisites", e.target.value)} className={inputCls} /></F>
        <F label="Certification Note"><input value={v.certificationNote || ""} onChange={e => s("certificationNote", e.target.value)} className={inputCls} /></F>
        <F label="SEO Title"><input value={v.seoTitle || ""} onChange={e => s("seoTitle", e.target.value)} className={inputCls} /></F>
        <F label="SEO Description"><input value={v.seoDesc || ""} onChange={e => s("seoDesc", e.target.value)} className={inputCls} /></F>
      </div>
      <div className="flex flex-wrap gap-6">
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.published} onChange={e => s("published", e.target.checked)} className={chk} />Published (visible publicly)</label>
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.featured} onChange={e => s("featured", e.target.checked)} className={chk} />Featured</label>
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.isSample} onChange={e => s("isSample", e.target.checked)} className={chk} />Sample listing label</label>
      </div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full w-full sm:w-auto">Save Course</button>
    </form>
  );
}

/* ---------- SCHEDULES ---------- */
function SchedulesSection({ rows, courses, onNew, onEdit, onDelete }: any) {
  const sorted = [...rows].sort((a: any, b: any) => a.date.localeCompare(b.date));
  return (
    <div className="fade-up">
      <div className="flex justify-end mb-5"><AddBtn onClick={onNew}>New Class Session</AddBtn></div>
      {sorted.length === 0 ? <Empty t="No class sessions scheduled. Create one to open booking for a course." /> : (
        <div className="bg-white rounded-[22px] border border-sky/50 overflow-hidden overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide text-slate2 bg-mist">{["Date", "Time", "Course", "Seats", "Location", "Status", ""].map(h => <th key={h} className="px-5 py-3.5">{h}</th>)}</tr></thead>
            <tbody>{sorted.map((r: any) => { const c = courses.find((x: any) => x.id === r.courseId); const left = r.seatsTotal - r.seatsBooked; return (
              <tr key={r.id} className="border-t border-sky/30">
                <td className="px-5 py-3.5 font-bold text-navy whitespace-nowrap">{new Date(r.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}</td>
                <td className="px-5 py-3.5 whitespace-nowrap">{r.startTime}–{r.endTime}</td>
                <td className="px-5 py-3.5 font-medium">{c?.title || "—"}</td>
                <td className="px-5 py-3.5"><span className={`font-bold ${left <= 0 ? "text-crimson" : left <= 3 ? "text-amber-600" : "text-emerald-600"}`}>{left} left</span> <span className="text-slate2 text-xs">({r.seatsBooked}/{r.seatsTotal})</span><div className="w-24 h-1.5 bg-mist rounded-full mt-1 overflow-hidden"><div className="h-full bg-navy" style={{ width: `${r.seatsTotal ? (r.seatsBooked / r.seatsTotal) * 100 : 0}%` }} /></div></td>
                <td className="px-5 py-3.5 text-slate2 text-xs max-w-[180px] truncate" title={r.location}>{r.location}</td>
                <td className="px-5 py-3.5"><StatusPill v={r.status} /></td>
                <td className="px-5 py-3.5"><RowActions onEdit={() => onEdit(r)} onDelete={() => onDelete(r.id)} /></td>
              </tr>); })}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
function SessionForm({ v, set, courses, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <F label="Course *"><select required value={v.courseId || ""} onChange={e => s("courseId", e.target.value)} className={inputCls}><option value="">Select a course…</option>{courses.map((c: any) => <option key={c.id} value={c.id}>{c.title}</option>)}</select></F>
      <div className="grid sm:grid-cols-3 gap-4">
        <F label="Date *"><input required type="date" value={v.date || ""} onChange={e => s("date", e.target.value)} className={inputCls} /></F>
        <F label="Start Time"><input type="time" value={v.startTime || ""} onChange={e => s("startTime", e.target.value)} className={inputCls} /></F>
        <F label="End Time"><input type="time" value={v.endTime || ""} onChange={e => s("endTime", e.target.value)} className={inputCls} /></F>
        <F label="Total Seats"><input type="number" min="1" value={v.seatsTotal || 12} onChange={e => s("seatsTotal", e.target.value)} className={inputCls} /></F>
        <F label="Seats Booked"><input type="number" min="0" value={v.seatsBooked || 0} onChange={e => s("seatsBooked", e.target.value)} className={inputCls} /></F>
        <F label="Status"><select value={v.status || "open"} onChange={e => s("status", e.target.value)} className={inputCls}>{["open", "cancelled"].map(x => <option key={x}>{x}</option>)}</select></F>
      </div>
      <F label="Location"><input value={v.location || ""} onChange={e => s("location", e.target.value)} className={inputCls} /></F>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Save Session</button>
    </form>
  );
}

/* ---------- BOOKINGS ---------- */
function BookingsSection({ rows, filter, setFilter, reload, notify }: any) {
  const [notes, setNotes] = useState<Record<string, string>>({});
  const filtered = rows.filter((b: any) => filter === "all" ? true : filter === "upcoming" ? ["pending", "confirmed"].includes(b.status) : b.status === filter);
  async function act(id: string, payload: any, msg: string) {
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "update", id, ...payload }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return alert(d.error || "Failed");
    notify(msg); reload();
  }
  function exportCsv() {
    const head = "Reference,Student,Email,Phone,Course,Attendees,Status,Payment,Total,Created\n";
    const body = rows.map((b: any) => [b.ref, `"${b.studentName}"`, b.email, b.phone || "", `"${b.courseTitle || ""}"`, b.attendees, b.status, b.paymentStatus, (b.totalCents / 100).toFixed(2), new Date(b.createdAt).toISOString()].join(",")).join("\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([head + body], { type: "text/csv" })); a.download = "anew-bookings.csv"; a.click();
  }
  const filters = [["all", "All"], ["upcoming", "Upcoming"], ["pending", "Pending"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["cancelled", "Cancelled"]];
  return (
    <div className="fade-up">
      <div className="flex flex-wrap gap-2 items-center justify-between mb-5">
        <div className="flex flex-wrap gap-2">{filters.map(([v, l]) => <button key={v} onClick={() => setFilter(v)} className={`px-4 py-2 rounded-full text-[13px] font-bold transition ${filter === v ? "bg-navy text-white" : "bg-white border border-sky/60 text-slate-600 hover:border-crimson hover:text-crimson"}`}>{l}</button>)}</div>
        <button onClick={exportCsv} className="inline-flex items-center gap-1.5 bg-white border border-sky/60 font-bold text-sm px-4 py-2.5 rounded-full hover:border-crimson hover:text-crimson"><Download size={15} />Export CSV</button>
      </div>
      {filtered.length === 0 ? <Empty t="No bookings in this view yet." /> : (
        <div className="space-y-3">
          {filtered.map((b: any) => (
            <div key={b.id} className="bg-white rounded-[22px] border border-sky/50 p-5">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="font-mono font-bold text-crimson text-sm">{b.ref}</p>
                  <p className="font-display text-navy mt-0.5">{b.studentName} <span className="text-slate2 font-medium text-sm">· {b.courseTitle}</span></p>
                  <p className="text-xs text-slate2 mt-1">{b.email}{b.phone ? ` · ${b.phone}` : ""} · {b.attendees} attendee(s) · {money(b.totalCents)} · {new Date(b.createdAt).toLocaleDateString()}</p>
                  {b.attendeeNames && <p className="text-xs text-slate2">Attendees: {b.attendeeNames}</p>}
                  {(b.notes || b.internalNotes) && <p className="text-xs text-slate2 mt-1"><b>Notes:</b> {b.notes} {b.internalNotes && <span className="bg-amber-50 px-2 py-0.5 rounded">Internal: {b.internalNotes}</span>}</p>}
                </div>
                <div className="flex flex-col items-end gap-1.5"><StatusPill v={b.status} /><span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-mist text-slate-600">Pay: {b.paymentStatus}</span></div>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-sky/30">
                <select defaultValue={b.status} onChange={e => act(b.id, { status: e.target.value }, "Booking status updated.")} className="rounded-full border border-sky/60 text-sm px-3 py-2 bg-white font-semibold">
                  {["pending", "confirmed", "completed", "cancelled", "reschedule_requested", "cancel_requested"].map(x => <option key={x} value={x}>{x.replace("_", " ")}</option>)}
                </select>
                <select defaultValue={b.paymentStatus} onChange={e => act(b.id, { paymentStatus: e.target.value }, "Payment status updated.")} className="rounded-full border border-sky/60 text-sm px-3 py-2 bg-white font-semibold">
                  {["pending", "paid", "waived"].map(x => <option key={x}>{x}</option>)}
                </select>
                <input value={notes[b.id] || ""} onChange={e => setNotes({ ...notes, [b.id]: e.target.value })} placeholder="Add internal note…" className="flex-1 min-w-[160px] rounded-full border border-sky/60 px-4 py-2 text-sm" />
                <button onClick={() => act(b.id, { internalNotes: notes[b.id] }, "Internal note saved.")} className="bg-navy text-white text-sm font-bold px-4 py-2 rounded-full">Save Note</button>
                {b.status === "pending" && <button onClick={() => act(b.id, { status: "confirmed" }, "Booking confirmed.")} className="bg-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-full">Confirm Booking</button>}
                <a href={`mailto:${b.email}?subject=Your ANEW booking ${b.ref}`} className="text-sm font-bold text-crimson px-2 py-2 hover:underline">Email student</a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- STUDENTS ---------- */
function StudentsSection({ rows, bookings }: any) {
  if (!rows.length) return <Empty t="No student accounts yet. Students appear here after registering." />;
  return (
    <div className="bg-white rounded-[22px] border border-sky/50 overflow-hidden overflow-x-auto fade-up">
      <table className="w-full text-sm min-w-[680px]">
        <thead><tr className="text-left text-xs uppercase tracking-wide text-slate2 bg-mist">{["Student", "Email", "Phone", "Role", "Bookings", "Joined"].map(h => <th key={h} className="px-5 py-3.5">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r: any) => <tr key={r.id} className="border-t border-sky/30"><td className="px-5 py-3.5 font-bold text-navy">{r.name}</td><td className="px-5 py-3.5">{r.email}</td><td className="px-5 py-3.5 text-slate2">{r.phone || "—"}</td><td className="px-5 py-3.5"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full capitalize ${r.role === "admin" ? "bg-navy text-white" : "bg-mist text-slate-700"}`}>{r.role}</span></td><td className="px-5 py-3.5 font-bold">{bookings.filter((b: any) => b.userId === r.id).length}</td><td className="px-5 py-3.5 text-slate2">{new Date(r.createdAt).toLocaleDateString()}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

/* ---------- INQUIRIES ---------- */
function InquiriesSection({ rows, reload, notify, doCms }: any) {
  async function setStatus(id: string, status: string) { await doCms("inquiries", "update", { status }, id, "Inquiry status updated."); }
  if (!rows.length) return <Empty t="No inquiries yet. Contact and group-training form submissions will appear here." />;
  return (
    <div className="space-y-3 fade-up">
      {rows.map((r: any) => (
        <div key={r.id} className="bg-white rounded-[22px] border border-sky/50 p-5">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 flex-wrap"><span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${r.type === "group" ? "bg-navy text-white" : "bg-softred text-crimson"}`}>{r.type === "group" ? "Group Training" : "Contact"}</span><StatusPill v={r.status} /><span className="text-xs text-slate2">{new Date(r.createdAt).toLocaleString()}</span></p>
              <p className="font-display text-navy mt-2">{r.name}{r.organization ? ` · ${r.organization}` : ""}</p>
              <p className="text-sm text-slate2">{r.email}{r.phone ? ` · ${r.phone}` : ""}{r.subject ? ` · ${r.subject}` : ""}</p>
              {(r.attendees > 0 || r.preferredDate) && <p className="text-xs font-semibold text-ink mt-1">{r.attendees > 0 && `${r.attendees} attendees`}{r.preferredDate && ` · Preferred: ${r.preferredDate}`}</p>}
              <p className="text-sm text-slate-600 leading-relaxed mt-2 whitespace-pre-line">{r.message}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-sky/30 items-center">
            <select value={r.status} onChange={e => setStatus(r.id, e.target.value)} className="rounded-full border border-sky/60 text-sm px-3 py-2 bg-white font-semibold">{["new", "reviewed", "replied", "closed"].map(x => <option key={x}>{x}</option>)}</select>
            <a href={`mailto:${r.email}?subject=Re: ${r.subject || "Your ANEW inquiry"}`} className="bg-navy text-white text-sm font-bold px-4 py-2 rounded-full">Reply by Email</a>
            <button onClick={() => confirm("Delete this inquiry?") && doCms("inquiries", "delete", null, r.id, "Inquiry deleted.")} className="text-sm font-bold text-crimson px-3 py-2 hover:underline">Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- POSTS / TESTIMONIALS / FAQ ---------- */
function PostsSection({ rows, onNew, onEdit, onDelete, onDup }: any) {
  return (
    <div className="fade-up">
      <div className="flex justify-end mb-5"><AddBtn onClick={onNew}>New Article</AddBtn></div>
      {rows.length === 0 ? <Empty t="No articles yet. Publish your first resource article." /> : (
        <div className="space-y-3">{rows.map((r: any) => (
          <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-4 flex gap-4 items-center">
            <img src={r.image} alt="" className="w-20 h-16 rounded-xl object-cover shrink-0 hidden sm:block" />
            <div className="flex-1 min-w-0"><p className="font-display font-semibold text-navy truncate">{r.title}</p><p className="text-xs text-slate2 mt-0.5">{r.category} · /resources/{r.slug}</p><p className="mt-1.5"><span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${r.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{r.published ? "Published" : "Draft"}</span> <Link href={`/resources/${r.slug}`} className="text-xs text-crimson font-bold inline-flex items-center gap-1 hover:underline ml-1"><ExternalLink size={11} />View</Link></p></div>
            <RowActions onEdit={() => onEdit(r)} onDup={() => onDup(r.id)} onDelete={() => onDelete(r.id)} />
          </div>))}</div>
      )}
    </div>
  );
}
function PostForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Title *"><input required value={v.title || ""} onChange={e => s("title", e.target.value)} className={inputCls} /></F>
        <F label="Slug"><input value={v.slug || ""} onChange={e => s("slug", e.target.value)} className={inputCls} placeholder="auto if blank" /></F>
        <F label="Category"><select value={v.category || "CPR Education"} onChange={e => s("category", e.target.value)} className={inputCls}>{["CPR Education", "First Aid Awareness", "Safety Preparation", "Training Information"].map(c => <option key={c}>{c}</option>)}</select></F>
        <F label="Author"><input value={v.author || ""} onChange={e => s("author", e.target.value)} className={inputCls} /></F>
        <F label="Image URL"><input value={v.image || ""} onChange={e => s("image", e.target.value)} className={inputCls} /></F>
        <F label="SEO Title"><input value={v.seoTitle || ""} onChange={e => s("seoTitle", e.target.value)} className={inputCls} /></F>
      </div>
      <F label="Excerpt"><textarea rows={2} value={v.excerpt || ""} onChange={e => s("excerpt", e.target.value)} className={inputCls} /></F>
      <F label="Content (blank line between paragraphs)"><textarea rows={9} value={v.content || ""} onChange={e => s("content", e.target.value)} className={inputCls} /></F>
      <F label="SEO Description"><input value={v.seoDesc || ""} onChange={e => s("seoDesc", e.target.value)} className={inputCls} /></F>
      <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.published} onChange={e => s("published", e.target.checked)} className={chk} />Published</label>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Save Article</button>
    </form>
  );
}
function TestimonialsSection({ rows, onNew, onEdit, onDelete }: any) {
  return (
    <div className="fade-up">
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm text-amber-900 mb-5 leading-relaxed"><b>Placeholder policy:</b> testimonials marked as placeholders are for layout only. Replace them with verified, permissioned student reviews before presenting them as real feedback.</div>
      <div className="flex justify-end mb-5"><AddBtn onClick={onNew}>Add Testimonial</AddBtn></div>
      <div className="space-y-3">{rows.map((r: any) => (
        <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-5 flex gap-4">
          <div className="flex-1 min-w-0"><p className="text-[15px] leading-relaxed">“{r.quote}”</p><p className="text-sm font-bold text-navy mt-2">{r.name} <span className="text-slate2 font-medium">· {r.role}</span> {r.isPlaceholder && <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded-full ml-1">PLACEHOLDER</span>}</p></div>
          <RowActions onEdit={() => onEdit(r)} onDelete={() => onDelete(r.id)} />
        </div>))}</div>
    </div>
  );
}
function TestimonialForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Name *"><input required value={v.name || ""} onChange={e => s("name", e.target.value)} className={inputCls} /></F>
        <F label="Role / Context"><input value={v.role || ""} onChange={e => s("role", e.target.value)} className={inputCls} placeholder="Student, Parent, Team Member…" /></F>
        <F label="Rating (1–5)"><input type="number" min="1" max="5" value={v.rating || 5} onChange={e => s("rating", parseInt(e.target.value))} className={inputCls} /></F>
      </div>
      <F label="Quote *"><textarea required rows={4} value={v.quote || ""} onChange={e => s("quote", e.target.value)} className={inputCls} /></F>
      <div className="flex flex-wrap gap-6">
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.published} onChange={e => s("published", e.target.checked)} className={chk} />Published</label>
        <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.isPlaceholder} onChange={e => s("isPlaceholder", e.target.checked)} className={chk} />Placeholder (not a verified review)</label>
      </div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Save Testimonial</button>
    </form>
  );
}
function FaqSection({ rows, onNew, onEdit, onDelete }: any) {
  return (
    <div className="fade-up">
      <div className="flex justify-end mb-5"><AddBtn onClick={onNew}>Add FAQ</AddBtn></div>
      <div className="space-y-3">{rows.map((r: any) => (
        <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-5 flex gap-4">
          <div className="flex-1"><p className="font-display font-semibold text-navy">{r.question}</p><p className="text-sm text-slate2 mt-1 leading-relaxed">{r.answer}</p></div>
          <RowActions onEdit={() => onEdit(r)} onDelete={() => onDelete(r.id)} />
        </div>))}</div>
    </div>
  );
}
function FaqForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <F label="Question *"><input required value={v.question || ""} onChange={e => s("question", e.target.value)} className={inputCls} /></F>
      <F label="Answer *"><textarea required rows={4} value={v.answer || ""} onChange={e => s("answer", e.target.value)} className={inputCls} /></F>
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Sort Order"><input type="number" value={v.sortOrder ?? 0} onChange={e => s("sortOrder", parseInt(e.target.value))} className={inputCls} /></F>
        <label className="flex gap-2 text-sm font-semibold items-end pb-3"><input type="checkbox" checked={!!v.published} onChange={e => s("published", e.target.checked)} className={chk} />Published</label>
      </div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Save FAQ</button>
    </form>
  );
}

/* ---------- PAGE BUILDER ---------- */
const SECTION_TYPES = ["hero", "split-hero", "image-text", "full-width-image", "course-grid", "feature-grid", "testimonials", "faq", "statistics", "cta", "contact-form", "richtext", "gallery", "video"];
function PagesSection({ rows, pageEdit, setPageEdit, reload, notify, doCms }: any) {
  const [newPage, setNewPage] = useState({ title: "", slug: "" });
  async function create() {
    if (!newPage.title.trim()) return alert("Enter a page title.");
    await doCms("pages", "create", { title: newPage.title, slug: newPage.slug || undefined, published: false, sections: [{ type: "hero", heading: newPage.title, body: "" }, { type: "richtext", heading: "New Section", body: "Edit this content…" }] }, undefined, "Page created as draft.");
    setNewPage({ title: "", slug: "" });
  }
  function updSection(i: number, patch: any) { const secs = pageEdit.sections.map((x: any, idx: number) => idx === i ? { ...x, ...patch } : x); setPageEdit({ ...pageEdit, sections: secs }); }
  function move(i: number, dir: number) { const secs = [...pageEdit.sections]; const j = i + dir; if (j < 0 || j >= secs.length) return; [secs[i], secs[j]] = [secs[j], secs[i]]; setPageEdit({ ...pageEdit, sections: secs }); }
  return (
    <div className="fade-up">
      <div className="bg-white rounded-[22px] border border-sky/50 p-6 mb-4">
        <h3 className="font-display text-navy">Create a New Page</h3>
        <p className="text-sm text-slate2 mt-1">New pages start as drafts. Build sections below, then publish. Slug auto-generates from the title if left blank.</p>
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <input value={newPage.title} onChange={e => setNewPage({ ...newPage, title: e.target.value })} placeholder="Page title" className={inputCls + " flex-1"} />
          <input value={newPage.slug} onChange={e => setNewPage({ ...newPage, slug: e.target.value })} placeholder="URL slug (optional)" className={inputCls + " sm:max-w-[220px]"} />
          <button onClick={create} className="bg-crimson text-white font-bold text-sm px-6 py-3 rounded-full shrink-0">Create Page</button>
        </div>
      </div>
      {!pageEdit ? (
        <div className="space-y-3">
          {rows.map((r: any) => (
            <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-5 flex flex-wrap gap-3 items-center">
              <div className="flex-1 min-w-[200px]"><p className="font-display font-semibold text-navy">{r.title}</p><p className="text-xs text-slate2">/{r.slug} · {(r.sections || []).length} section(s)</p></div>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${r.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{r.published ? "Published" : "Draft"}</span>
              <button onClick={() => setPageEdit({ ...r, sections: r.sections || [] })} className="bg-navy text-white text-sm font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"><Pencil size={14} />Edit Sections</button>
              <button onClick={() => doCms("pages", "duplicate", null, r.id, "Page duplicated.")} className="border border-sky/60 text-sm font-bold px-4 py-2.5 rounded-full hover:border-crimson hover:text-crimson">Duplicate</button>
              <button onClick={() => confirm("Delete this page?") && doCms("pages", "delete", null, r.id, "Page deleted.")} className="text-crimson text-sm font-bold px-2 py-2.5 hover:underline">Delete</button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid xl:grid-cols-[1fr_420px] gap-4 items-start">
          <div className="bg-white rounded-[22px] border border-sky/50 p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h3 className="font-display text-navy">Editing: {pageEdit.title}</h3>
              <button onClick={() => setPageEdit(null)} className="text-sm font-bold text-slate2 hover:text-crimson">← Back to pages</button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <F label="Page Title"><input value={pageEdit.title || ""} onChange={e => setPageEdit({ ...pageEdit, title: e.target.value })} className={inputCls} /></F>
              <F label="URL Slug"><input value={pageEdit.slug || ""} onChange={e => setPageEdit({ ...pageEdit, slug: e.target.value })} className={inputCls} /></F>
              <F label="SEO Title"><input value={pageEdit.seoTitle || ""} onChange={e => setPageEdit({ ...pageEdit, seoTitle: e.target.value })} className={inputCls} /></F>
              <F label="SEO Description"><input value={pageEdit.seoDesc || ""} onChange={e => setPageEdit({ ...pageEdit, seoDesc: e.target.value })} className={inputCls} /></F>
            </div>
            <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!pageEdit.published} onChange={e => setPageEdit({ ...pageEdit, published: e.target.checked })} className={chk} />Published</label>
            <div className="space-y-3 pt-2">
              <p className="font-display font-semibold text-navy text-sm uppercase tracking-wide">Sections — reorder, edit, remove</p>
              {pageEdit.sections.map((sec: any, i: number) => (
                <div key={i} className="border border-sky/60 rounded-2xl p-4 bg-mist/60">
                  <div className="flex items-center gap-2 flex-wrap mb-3">
                    <select value={sec.type} onChange={e => updSection(i, { type: e.target.value })} className="rounded-full border border-sky/60 bg-white text-sm px-3 py-1.5 font-bold capitalize">{SECTION_TYPES.map(t => <option key={t}>{t}</option>)}</select>
                    <span className="text-xs text-slate2 font-bold">#{i + 1}</span>
                    <span className="ml-auto flex gap-1">
                      <button onClick={() => move(i, -1)} className="w-8 h-8 rounded-lg bg-white border border-sky/60 grid place-items-center hover:border-crimson"><ChevronUp size={15} /></button>
                      <button onClick={() => move(i, 1)} className="w-8 h-8 rounded-lg bg-white border border-sky/60 grid place-items-center hover:border-crimson"><ChevronDown size={15} /></button>
                      <button onClick={() => setPageEdit({ ...pageEdit, sections: pageEdit.sections.filter((_: any, idx: number) => idx !== i) })} className="w-8 h-8 rounded-lg bg-white border border-sky/60 grid place-items-center text-crimson hover:border-crimson"><Trash2 size={15} /></button>
                    </span>
                  </div>
                  <input value={sec.heading || ""} onChange={e => updSection(i, { heading: e.target.value })} placeholder="Section heading" className={inputCls + " mb-2"} />
                  <textarea rows={2} value={sec.body || ""} onChange={e => updSection(i, { body: e.target.value })} placeholder="Section body text…" className={inputCls} />
                  <input value={sec.image || ""} onChange={e => updSection(i, { image: e.target.value })} placeholder="Image URL (optional)" className={inputCls + " mt-2"} />
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <input value={sec.buttonText || ""} onChange={e => updSection(i, { buttonText: e.target.value })} placeholder="Button text (optional)" className={inputCls} />
                    <input value={sec.buttonLink || ""} onChange={e => updSection(i, { buttonLink: e.target.value })} placeholder="Button link (optional)" className={inputCls} />
                  </div>
                </div>
              ))}
              <button onClick={() => setPageEdit({ ...pageEdit, sections: [...pageEdit.sections, { type: "richtext", heading: "New Section", body: "" }] })} className="w-full border-2 border-dashed border-slate-300 hover:border-crimson hover:text-crimson font-bold text-sm py-3.5 rounded-2xl transition">+ Add Section</button>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <button onClick={async () => { await doCms("pages", "update", { title: pageEdit.title, slug: pageEdit.slug, seoTitle: pageEdit.seoTitle, seoDesc: pageEdit.seoDesc, published: pageEdit.published, sections: pageEdit.sections }, pageEdit.id, "Page saved."); setPageEdit(null); }} className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Save Page</button>
              <button onClick={() => setPageEdit(null)} className="border border-sky/60 font-bold px-6 py-3 rounded-full bg-white">Cancel</button>
            </div>
          </div>
          <div className="bg-white rounded-[22px] border border-sky/50 p-5 xl:sticky xl:top-24">
            <p className="font-display text-navy flex items-center gap-2"><Eye size={18} className="text-crimson" />Live Preview</p>
            <div className="mt-4 border border-sky/60 rounded-2xl overflow-hidden">
              <div className="bg-navy text-white px-5 py-4"><p className="text-[10px] tracking-widest uppercase text-red-300 font-bold">/{pageEdit.slug}</p><p className="font-display leading-snug mt-1">{pageEdit.title}</p></div>
              <div className="p-5 space-y-3 max-h-[420px] overflow-y-auto bg-mist">
                {pageEdit.sections.length === 0 && <p className="text-sm text-slate2 text-center py-6">No sections yet — add one to preview.</p>}
                {pageEdit.sections.map((sec: any, i: number) => (
                  <div key={i} className={`rounded-xl p-4 ${sec.type === "cta" ? "bg-crimson text-white" : sec.type === "hero" ? "bg-navy text-white" : "bg-white border border-sky/60"}`}>
                    <p className="text-[10px] font-bold tracking-widest uppercase opacity-60">{sec.type}</p>
                    {sec.image && <img src={sec.image} alt="" className="w-full h-24 object-cover rounded-lg mt-2" />}
                    <p className="font-display font-semibold mt-1.5 leading-snug">{sec.heading || "Untitled heading"}</p>
                    {sec.body && <p className="text-sm opacity-80 mt-1 leading-relaxed">{sec.body}</p>}
                    {sec.buttonText && <span className="inline-block mt-2 bg-crimson text-white text-xs font-bold px-4 py-2 rounded-full">{sec.buttonText}</span>}
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-slate2 mt-3 leading-relaxed">Preview updates as you type. Saving stores sections in the database — the same record the public site can render for custom pages.</p>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- MEDIA ---------- */
function MediaSection({ rows, reload, notify, doCms, setEditing, setModal }: any) {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r: any) => `${r.name} ${r.folder}`.toLowerCase().includes(q.toLowerCase()));
  function onFile(e: any) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try { await cms("media", "create", { name: file.name, url: String(reader.result), alt: file.name.replace(/\.[^.]+$/, ""), folder: "Uploads", kind: file.type.startsWith("image") ? "image" : "document" }); notify("File uploaded to media library."); reload(); }
      catch (err: any) { alert(err.message || "Upload failed"); }
    };
    reader.readAsDataURL(file);
  }
  return (
    <div className="fade-up">
      <div className="flex flex-wrap gap-3 items-center justify-between mb-5">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search media…" className={inputCls + " max-w-xs rounded-full"} />
        <div className="flex gap-2 flex-wrap">
          <label className="bg-navy text-white font-bold text-sm px-5 py-2.5 rounded-full cursor-pointer inline-flex items-center gap-1.5 hover:bg-deep"><Plus size={15} />Upload File<input type="file" accept="image/*,.pdf" className="hidden" onChange={onFile} /></label>
          <AddBtn onClick={() => { setEditing({ folder: "General", kind: "image" }); setModal("media"); }}>Add by URL</AddBtn>
        </div>
      </div>
      {filtered.length === 0 ? <Empty t="No media yet. Upload an image or add one by URL — it becomes selectable across the site." /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((r: any) => (
            <div key={r.id} className="bg-white rounded-[22px] border border-sky/50 overflow-hidden">
              {r.kind === "image" && r.url.startsWith("http") || r.url.startsWith("data:") ? <img src={r.url} alt={r.alt || r.name} className="h-40 w-full object-cover" /> : <div className="h-40 bg-mist grid place-items-center text-slate2 font-bold text-sm px-4 text-center">{r.name}</div>}
              <div className="p-4">
                <p className="font-bold text-sm text-navy truncate" title={r.name}>{r.name}</p>
                <p className="text-xs text-slate2 mt-0.5">{r.folder} · {r.alt || "No alt text"}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => { navigator.clipboard?.writeText(r.url); notify("Image URL copied to clipboard."); }} className="flex-1 bg-mist hover:bg-softred hover:text-crimson text-xs font-bold py-2 rounded-full transition">Copy URL</button>
                  <button onClick={() => confirm("Delete this media asset?") && doCms("media", "delete", null, r.id, "Media deleted.")} className="text-crimson text-xs font-bold px-3 py-2 hover:bg-softred rounded-full">Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function MediaForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <F label="File Name *"><input required value={v.name || ""} onChange={e => s("name", e.target.value)} className={inputCls} /></F>
      <F label="Image URL *"><input required value={v.url || ""} onChange={e => s("url", e.target.value)} className={inputCls} placeholder="https://…" /></F>
      {v.url && <img src={v.url} alt="" className="w-full h-36 object-cover rounded-xl" onError={(e: any) => e.currentTarget.style.display = "none"} />}
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Alt Text (accessibility & SEO)"><input value={v.alt || ""} onChange={e => s("alt", e.target.value)} className={inputCls} /></F>
        <F label="Folder"><input value={v.folder || "General"} onChange={e => s("folder", e.target.value)} className={inputCls} /></F>
      </div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-7 py-3 rounded-full">Add to Library</button>
    </form>
  );
}

/* ---------- SETTINGS ---------- */
function SettingsSection({ form, setForm, save, audit }: any) {
  const s = (k: string, v: string) => setForm({ ...form, [k]: v });
  const stripeConfigured = form.paymentMode && form.paymentMode !== "registration_request";
  return (
    <div className="space-y-4 fade-up">
      <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
        <div className="bg-white rounded-[22px] border border-sky/50 p-6 sm:p-7">
          <h3 className="font-display text-lg text-navy mb-4">General & Business</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <F label="Announcement Bar Text"><input value={form.announcement || ""} onChange={e => s("announcement", e.target.value)} className={inputCls} /></F>
            <F label="Announcement Bar"><select value={form.announcementEnabled || "true"} onChange={e => s("announcementEnabled", e.target.value)} className={inputCls}><option value="true">Enabled</option><option value="false">Hidden</option></select></F>
            <F label="Business Email"><input value={form.email || ""} onChange={e => s("email", e.target.value)} className={inputCls} /></F>
            <F label="Phone"><input value={form.phone || ""} onChange={e => s("phone", e.target.value)} className={inputCls} /></F>
            <F label="Location"><input value={form.location || ""} onChange={e => s("location", e.target.value)} className={inputCls} /></F>
            <F label="Business Hours"><input value={form.hours || ""} onChange={e => s("hours", e.target.value)} className={inputCls} /></F>
          </div>
        </div>
        <div className="bg-white rounded-[22px] border border-sky/50 p-6 sm:p-7">
          <h3 className="font-display text-lg text-navy mb-4">Instructor Profile (About Page)</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <F label="Instructor Name"><input value={form.instructorName || ""} onChange={e => s("instructorName", e.target.value)} className={inputCls} /></F>
            <F label="Title"><input value={form.instructorTitle || ""} onChange={e => s("instructorTitle", e.target.value)} className={inputCls} /></F>
          </div>
          <div className="mt-4"><F label="Biography"><textarea rows={4} value={form.instructorBio || ""} onChange={e => s("instructorBio", e.target.value)} className={inputCls} /></F></div>
          <div className="mt-4"><F label="Qualifications & Credentials"><textarea rows={3} value={form.instructorCreds || ""} onChange={e => s("instructorCreds", e.target.value)} className={inputCls} /></F></div>
        </div>
        <div className="bg-white rounded-[22px] border border-sky/50 p-6 sm:p-7">
          <h3 className="font-display text-lg text-navy mb-4">Booking, Tax & Payments</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            <F label="Tax Rate (decimal, e.g. 0.0975)"><input value={form.taxRate || ""} onChange={e => s("taxRate", e.target.value)} className={inputCls} /></F>
            <F label="Default Class Capacity"><input value={form.defaultCapacity || ""} onChange={e => s("defaultCapacity", e.target.value)} className={inputCls} /></F>
            <F label="Payment Mode"><select value={form.paymentMode || "registration_request"} onChange={e => s("paymentMode", e.target.value)} className={inputCls}><option value="registration_request">Registration Request (no online payment)</option><option value="stripe_test">Stripe — Test Mode</option></select></F>
          </div>
          <p className={`mt-4 text-sm rounded-xl px-4 py-3 leading-relaxed ${stripeConfigured ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-amber-50 text-amber-900 border border-amber-200"}`}>
            <b>{stripeConfigured ? "Stripe test mode selected." : "Online payment not configured."}</b> {stripeConfigured ? "Add your Stripe secret key as a server environment variable (STRIPE_SECRET_KEY) to enable Checkout Sessions — card details are never stored on this site." : "Checkout currently collects registration requests only. To accept payments, configure Stripe keys server-side and switch the mode above. Email delivery is likewise not yet configured — configure an email provider via server environment variables."}
          </p>
        </div>
        <div className="bg-white rounded-[22px] border border-sky/50 p-6 sm:p-7">
          <h3 className="font-display text-lg text-navy mb-4">SEO Defaults</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            <F label="Site Title"><input value={form.siteTitle || ""} onChange={e => s("siteTitle", e.target.value)} className={inputCls} /></F>
            <F label="Meta Description"><input value={form.metaDesc || ""} onChange={e => s("metaDesc", e.target.value)} className={inputCls} /></F>
          </div>
        </div>
        <button className="bg-crimson hover:bg-crimson-dark text-white font-bold px-8 py-3.5 rounded-full shadow">Save All Settings</button>
      </form>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6 sm:p-7">
        <h3 className="font-display text-lg text-navy flex items-center gap-2"><ShieldCheck size={19} className="text-crimson" />Staff, Permissions & Audit Log</h3>
        <p className="text-sm text-slate2 mt-2 leading-relaxed">Access is role-based and enforced server-side: only accounts with the <b>admin</b> role can open this dashboard or call management APIs. Student accounts can only access their own bookings. Key admin actions are recorded below.</p>
        <div className="mt-4 space-y-2">
          {audit.length === 0 && <p className="text-sm text-slate2">No recorded actions yet.</p>}
          {audit.map((a: any) => <div key={a.id} className="flex flex-wrap gap-x-3 text-sm border-b border-slate-50 pb-2"><span className="font-mono text-xs bg-mist px-2 py-1 rounded">{a.action}</span><span className="text-slate2">{a.actor}</span><span className="truncate text-slate-500">{a.detail}</span><span className="ml-auto text-xs text-slate-400">{new Date(a.createdAt).toLocaleString()}</span></div>)}
        </div>
        <div className="mt-5 bg-mist rounded-xl p-4 text-sm text-slate2 leading-relaxed">Legal pages (Privacy, Terms, Cancellation, Accessibility, Cookies) are editable content — review the published pages and have counsel approve final text before launch. Demo admin: <b className="text-ink">admin@anewcprservices.com</b></div>
      </div>
    </div>
  );
}

/* ================= NEW ADMIN MODULES ================= */
function CategoriesSection({ form, set, save, courses }: any) {
  const list: string[] = (form.categories || "").split(",").map((c: string) => c.trim()).filter(Boolean);
  const [name, setName] = useState("");
  function update(next: string[]) { set({ ...form, categories: next.join(",") }); }
  return (
    <div className="space-y-4 fade-up">
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Training Categories</h3>
        <p className="text-sm text-slate2 mt-1">Categories organize the public catalog and filters. Removing a category does not delete courses — reassign them in the course editor.</p>
        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="New category name" className="flex-1 rounded-full border border-sky/70 px-4 py-2.5 text-sm" />
          <button onClick={() => { if (!name.trim()) return; update([...list, name.trim()]); setName(""); }} className="bg-navy text-white font-semibold text-sm px-5 py-2.5 rounded-full">Add Category</button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-5">
          {list.map(c => {
            const count = courses.filter((x: any) => x.category === c).length;
            return (
              <div key={c} className="border border-sky/60 rounded-xl p-4 flex items-center justify-between gap-2 bg-mist/60">
                <div><p className="font-semibold text-navy text-sm">{c}</p><p className="text-[11.5px] text-slate2">{count} course{count === 1 ? "" : "s"}</p></div>
                <button onClick={() => update(list.filter(x => x !== c))} aria-label={`Remove ${c}`} className="w-8 h-8 rounded-lg bg-white border border-sky/60 text-crimson grid place-items-center hover:bg-softred"><Trash2 size={14} /></button>
              </div>
            );
          })}
        </div>
        <button onClick={save} className="mt-5 bg-crimson hover:bg-crimson-dark text-white font-semibold text-sm px-6 py-3 rounded-full">Save Categories</button>
      </div>
    </div>
  );
}

function OrdersSection({ orders }: { orders: any[] }) {
  return (
    <div className="fade-up">
      {orders.length === 0 ? <Empty t="No orders yet. An order record is created each time a registration request is submitted." /> : (
        <div className="bg-white rounded-[22px] border border-sky/50 overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead><tr className="text-left text-[11px] uppercase tracking-wide text-lavender bg-mist">{["Reference", "Email", "Items", "Subtotal", "Tax", "Total", "Status", "Mode", "Created"].map(h => <th key={h} className="px-5 py-3.5">{h}</th>)}</tr></thead>
            <tbody>{orders.map((o: any) => (
              <tr key={o.id} className="border-t border-sky/30">
                <td className="px-5 py-3.5 font-mono font-semibold text-crimson">{o.bookingRef}</td>
                <td className="px-5 py-3.5">{o.email}</td>
                <td className="px-5 py-3.5 text-slate2 max-w-[220px] truncate">{(o.itemsJson || []).map((i: any) => i.title).join(", ") || "—"}</td>
                <td className="px-5 py-3.5">{money(o.subtotalCents)}</td>
                <td className="px-5 py-3.5">{money(o.taxCents)}</td>
                <td className="px-5 py-3.5 font-semibold text-navy">{money(o.totalCents)}</td>
                <td className="px-5 py-3.5"><StatusPill v={o.status === "pending_confirmation" ? "pending" : o.status} /></td>
                <td className="px-5 py-3.5 text-[11.5px] text-slate2">{o.paymentMode === "registration_request" ? "Registration request" : o.paymentMode}</td>
                <td className="px-5 py-3.5 text-slate2 text-xs">{new Date(o.createdAt).toLocaleDateString()}</td>
              </tr>))}</tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-slate2 mt-3">Online card payments are not configured. Orders are recorded as registration requests with no charge taken; Stripe keys must be configured server-side before payments can be enabled.</p>
    </div>
  );
}

function PaymentsSection({ bookings, stats }: any) {
  const paid = bookings.filter((b: any) => b.paymentStatus === "paid");
  const pending = bookings.filter((b: any) => b.paymentStatus === "pending");
  const revenue = paid.reduce((a: number, b: any) => a + (b.totalCents || 0), 0);
  return (
    <div className="space-y-4 fade-up">
      <div className="grid sm:grid-cols-3 gap-4">
        {[["Confirmed payments", paid.length, CreditCard], ["Pending", pending.length, Clock], ["Verified revenue", money(revenue), DollarSign]].map(([label, value, Icon]: any) => (
          <div key={label} className="bg-white rounded-[22px] border border-sky/50 p-6"><span className="w-10 h-10 rounded-xl bg-sky-soft text-navy grid place-items-center"><Icon size={19} /></span><p className="font-display text-[28px] text-navy mt-3">{value}</p><p className="text-[12.5px] font-semibold text-slate2">{label}</p></div>
        ))}
      </div>
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 text-sm text-amber-900 leading-relaxed">
        <b>Payment provider status: not configured.</b> Revenue is shown only from bookings marked as paid by an administrator. No card data is stored on this platform. Configure Stripe server-side (STRIPE_SECRET_KEY + webhook) to accept live payments; until then checkout operates in registration-request mode.
      </div>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy mb-3">Payment activity</h3>
        {bookings.length === 0 ? <p className="text-sm text-slate2">No payment activity yet.</p> : (
          <div className="space-y-2.5">
            {bookings.slice(0, 12).map((b: any) => (
              <div key={b.id} className="flex flex-wrap justify-between gap-2 border-b border-sky/30 pb-2.5 last:border-0">
                <div><p className="font-semibold text-sm text-navy">{b.studentName} <span className="text-slate2 font-normal">· {b.courseTitle}</span></p><p className="text-[11.5px] text-slate2 font-mono">{b.ref} · {b.paymentMode === "registration_request" ? "registration request" : b.paymentMode}</p></div>
                <div className="text-right"><p className="font-semibold text-sm text-navy">{money(b.totalCents)}</p><p className="text-[11px] font-bold uppercase text-slate2">{b.paymentStatus}</p></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function ResourcesSection({ rows, onNew, onEdit, onDelete }: any) {
  return (
    <div className="fade-up">
      <div className="flex flex-wrap justify-between gap-3 mb-5">
        <p className="text-sm text-slate2 max-w-xl">Booklets and downloadable resources shown on the public Resource Center. Course materials remain the property of their publishers — list only what ANEW is authorized to distribute.</p>
        <AddBtn onClick={onNew}>Add Resource</AddBtn>
      </div>
      {rows.length === 0 ? <Empty t="No resources listed yet. Add the BLS and Heartsaver booklets to display them on the site." /> : (
        <div className="grid sm:grid-cols-2 gap-4">
          {rows.map((r: any) => (
            <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-4 flex gap-4">
              <img src={r.image} alt="" className="w-20 h-28 object-cover rounded-lg shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="font-display text-[18px] text-navy leading-snug">{r.title}</p>
                <p className="text-[11.5px] text-slate2 mt-0.5">/{r.slug} · {r.type} · {r.published ? "Published" : "Draft"}</p>
                <p className="text-[12px] text-slate2 mt-1 line-clamp-2">{r.description}</p>
                <p className="text-[11.5px] font-semibold text-navy mt-1">{r.availability}{r.priceCents > 0 ? ` · ${money(r.priceCents)}` : ""}</p>
                <div className="mt-2"><RowActions onEdit={() => onEdit(r)} onDelete={() => onDelete(r.id)} /></div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
function ResourceForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Title *"><input required value={v.title || ""} onChange={e => s("title", e.target.value)} className={inputCls} /></F>
        <F label="Slug"><input value={v.slug || ""} onChange={e => s("slug", e.target.value)} className={inputCls} placeholder="auto if blank" /></F>
        <F label="Type"><select value={v.type || "Course Booklet"} onChange={e => s("type", e.target.value)} className={inputCls}>{["Course Booklet", "Guide", "Checklist", "Download"].map(x => <option key={x}>{x}</option>)}</select></F>
        <F label="Availability"><input value={v.availability || ""} onChange={e => s("availability", e.target.value)} className={inputCls} /></F>
        <F label="Price (USD, 0 = included)"><input type="number" step="0.01" min="0" value={v.price ?? 0} onChange={e => s("price", e.target.value)} className={inputCls} /></F>
        <F label="File / Download URL"><input value={v.fileUrl || ""} onChange={e => s("fileUrl", e.target.value)} className={inputCls} placeholder="Optional — only if authorized" /></F>
      </div>
      <F label="Cover image URL"><input value={v.image || ""} onChange={e => s("image", e.target.value)} className={inputCls} /></F>
      {v.image && <img src={v.image} alt="" className="w-full h-36 object-cover rounded-xl" />}
      <F label="Description"><textarea rows={3} value={v.description || ""} onChange={e => s("description", e.target.value)} className={inputCls} /></F>
      <label className="flex gap-2 text-sm font-semibold"><input type="checkbox" checked={!!v.published} onChange={e => s("published", e.target.checked)} className={chk} />Published on the public site</label>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-7 py-3 rounded-full">Save Resource</button>
    </form>
  );
}

function WebPagesSection({ rows, goBuilder, create, update, remove, dup }: any) {
  const [draft, setDraft] = useState({ title: "", slug: "" });
  return (
    <div className="fade-up space-y-4">
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Create a page</h3>
        <p className="text-sm text-slate2 mt-1">Published pages render immediately at <code className="bg-mist px-1.5 py-0.5 rounded">/your-slug</code>.</p>
        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <input value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} placeholder="Page title" className="flex-1 rounded-xl border border-sky/70 px-4 py-2.5 text-sm" />
          <input value={draft.slug} onChange={e => setDraft({ ...draft, slug: e.target.value })} placeholder="URL slug (optional)" className="sm:max-w-[220px] rounded-xl border border-sky/70 px-4 py-2.5 text-sm" />
          <button onClick={() => { if (!draft.title.trim()) return alert("Enter a page title."); create({ title: draft.title, slug: draft.slug || undefined, published: false, sections: [{ type: "richtext", heading: draft.title, body: "Edit this content in the Page Builder." }] }); setDraft({ title: "", slug: "" }); }} className="bg-navy text-white font-semibold text-sm px-5 py-2.5 rounded-full">Create Page</button>
        </div>
      </div>
      {rows.length === 0 ? <Empty t="No pages yet." /> : rows.map((r: any) => (
        <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-5 flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[200px]">
            <p className="font-semibold text-navy">{r.title}</p>
            <p className="text-[11.5px] text-slate2">/{r.slug} · {(r.sections || []).length} sections · {r.seoTitle ? "SEO set" : "No SEO title"}</p>
          </div>
          <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full ${r.published ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>{r.published ? "Published" : "Draft"}</span>
          <button onClick={() => update(r.id, { published: !r.published }, r.published ? "Page unpublished." : "Page published.")} className="border border-sky text-navy text-[12.5px] font-semibold px-4 py-2 rounded-full hover:border-navy">{r.published ? "Unpublish" : "Publish"}</button>
          <button onClick={() => goBuilder(r)} className="bg-navy text-white text-[12.5px] font-semibold px-4 py-2 rounded-full inline-flex items-center gap-1.5"><Pencil size={13} />Edit content</button>
          <a href={`/${r.slug}`} target="_blank" rel="noreferrer" className="text-crimson text-[12.5px] font-semibold px-2 py-2">View</a>
          <button onClick={() => dup(r.id)} className="text-slate2 text-[12.5px] font-semibold px-2 py-2 hover:text-navy">Duplicate</button>
          <button onClick={() => remove(r.id)} className="text-crimson text-[12.5px] font-semibold px-2 py-2">Delete</button>
        </div>
      ))}
    </div>
  );
}

function NavigationSection({ form, set, save }: any) {
  const [text, setText] = useState(form.navItems || "");
  const [err, setErr] = useState("");
  function commit() {
    try { const parsed = JSON.parse(text); if (!Array.isArray(parsed)) throw new Error(); set({ ...form, navItems: JSON.stringify(parsed) }); setErr(""); save(); }
    catch { setErr("Navigation must be valid JSON — an array of { label, href } objects."); }
  }
  return (
    <div className="bg-white rounded-[22px] border border-sky/50 p-6 space-y-4 fade-up">
      <div><h3 className="font-display text-xl text-navy">Primary Navigation</h3><p className="text-sm text-slate2 mt-1">Controls the desktop and mobile header menus. Use JSON so links stay structured. Example: <code className="bg-mist px-1.5 py-0.5 rounded text-xs">[{`{"label":"Home","href":"/"}`}]</code></p></div>
      <textarea rows={10} value={text} onChange={e => setText(e.target.value)} className={inputCls + " font-mono text-xs"} />
      {err && <p className="text-sm text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
      <div className="flex flex-wrap gap-2">
        <button onClick={commit} className="bg-crimson text-white font-semibold px-6 py-3 rounded-full text-sm">Save Navigation</button>
        <button onClick={() => { setText(JSON.stringify([{ label: "Home", href: "/" }, { label: "About", href: "/about" }, { label: "Training Programs", href: "/training" }, { label: "Class Schedule", href: "/class-schedule" }, { label: "Group Training", href: "/group-training" }, { label: "Resources", href: "/resources" }, { label: "Contact", href: "/contact" }], null, 2)); }} className="border border-sky text-navy font-semibold px-5 py-3 rounded-full text-sm">Reset to default</button>
      </div>
    </div>
  );
}

function SeoSection({ form, set, save }: any) {
  const s = (k: string, v: string) => set({ ...form, [k]: v });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="bg-white rounded-[22px] border border-sky/50 p-6 space-y-4 fade-up">
      <div><h3 className="font-display text-xl text-navy">SEO Manager</h3><p className="text-sm text-slate2 mt-1">Site-wide metadata. Individual courses, articles, and pages also have their own SEO fields.</p></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Site title"><input value={form.siteTitle || ""} onChange={e => s("siteTitle", e.target.value)} className={inputCls} /></F>
        <F label="Open Graph image URL"><input value={form.ogImage || ""} onChange={e => s("ogImage", e.target.value)} className={inputCls} placeholder="/brand/anew-mark.png" /></F>
      </div>
      <F label="Meta description"><textarea rows={3} value={form.metaDesc || ""} onChange={e => s("metaDesc", e.target.value)} className={inputCls} /></F>
      <F label="Local business city / region (structured data)"><input value={form.localSeo || ""} onChange={e => s("localSeo", e.target.value)} className={inputCls} placeholder="Nashville, Tennessee" /></F>
      <div className="bg-mist rounded-xl p-4 text-[12.5px] text-slate2 leading-relaxed">Technical SEO is live: <b>sitemap.xml</b> and <b>robots.txt</b> are generated from the database, every route has a unique title and description, and admin/account routes are excluded from indexing. Structured data does not claim ratings or credentials that have not been verified.</div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-6 py-3 rounded-full text-sm">Save SEO Settings</button>
    </form>
  );
}

function LegalSection({ form, set, save }: any) {
  const pages = [["privacy", "Privacy Policy"], ["terms", "Terms & Conditions"], ["cancellation", "Cancellation Policy"], ["refunds", "Refund Policy"], ["accessibility", "Accessibility Statement"], ["cookies", "Cookie Policy"]];
  const [active, setActive] = useState("privacy");
  const s = (k: string, v: string) => set({ ...form, [k]: v });
  let sections: [string, string][] = [];
  try { const raw = form[`legal.${active}.sections`]; if (raw) sections = JSON.parse(raw); } catch {}
  const serialized = sections.length ? sections.map(([h, b]) => `${h}|||${b.replace(/\n/g, "\\n")}`).join("\n\n") : "";
  return (
    <div className="bg-white rounded-[22px] border border-sky/50 p-6 space-y-4 fade-up">
      <div><h3 className="font-display text-xl text-navy">Legal Pages</h3><p className="text-sm text-slate2 mt-1">Edit the published policies. Have the business owner (and counsel where required) approve final wording — these pages do not by themselves establish legal compliance.</p></div>
      <div className="flex flex-wrap gap-2">
        {pages.map(([k, l]) => <button key={k} onClick={() => setActive(k)} className={`px-4 py-2 rounded-full text-[12.5px] font-semibold ${active === k ? "bg-navy text-white" : "bg-mist text-navy"}`}>{l}</button>)}
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <F label="Page title"><input value={form[`legal.${active}.title`] || ""} onChange={e => s(`legal.${active}.title`, e.target.value)} className={inputCls} placeholder="From default if blank" /></F>
        <F label="Last updated"><input value={form[`legal.${active}.updated`] || ""} onChange={e => s(`legal.${active}.updated`, e.target.value)} className={inputCls} placeholder="January 2026" /></F>
        <F label="Contact email for requests"><input value={form[`legal.${active}.contact`] || ""} onChange={e => s(`legal.${active}.contact`, e.target.value)} className={inputCls} placeholder="hello@anewcprservices.com" /></F>
      </div>
      <F label="Introduction"><textarea rows={3} value={form[`legal.${active}.intro`] || ""} onChange={e => s(`legal.${active}.intro`, e.target.value)} className={inputCls} placeholder="Leave blank to keep the current introduction." /></F>
      <F label="Sections — format: Heading ||| Paragraph (separate sections with a blank line)">
        <textarea rows={12} value={serialized} onChange={e => {
          const parsed: [string, string][] = e.target.value.split(/\n\s*\n/).map(block => { const [h, ...rest] = block.split("|||"); return [h.trim(), rest.join("|||").replace(/\\n/g, "\n").trim()] as [string, string]; }).filter(([h]) => h);
          s(`legal.${active}.sections`, JSON.stringify(parsed));
        }} className={inputCls + " font-mono text-[11.5px]"} placeholder={"Information We Collect ||| What we collect and why.\n\nHow We Use It ||| …"} />
      </F>
      <button onClick={save} className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-6 py-3 rounded-full text-sm">Save Legal Content</button>
      <div className="bg-mist rounded-xl p-4 text-[12.5px] text-slate2">If the sections field is left blank, the prepared default text for that page stays in place. Contact details supplied here are used in policy copy.</div>
    </div>
  );
}

function TemplatesSection({ rows, form, set, saveSettings, onNew, onEdit, onDelete }: any) {
  return (
    <div className="space-y-4 fade-up">
      <div className={`rounded-2xl p-5 text-sm leading-relaxed border ${form.emailProvider ? "bg-emerald-50 border-emerald-200 text-emerald-900" : "bg-amber-50 border-amber-200 text-amber-900"}`}>
        <p className="font-bold flex items-center gap-2"><Mail size={16} />Email delivery provider: {form.emailProvider ? `${form.emailProvider} configured` : "not configured"}</p>
        <p className="mt-1.5">{form.emailProvider ? "Templates are stored in the database. Delivery uses the configured server-side provider." : "Notification emails cannot be sent yet. Add provider credentials (server-side environment variables) and record the provider name below. Booking confirmations are still generated in-app and shown on screen."}</p>
        <div className="flex flex-wrap gap-2 mt-3 items-center">
          <input value={form.emailProvider || ""} onChange={e => set({ ...form, emailProvider: e.target.value })} placeholder="Provider name (e.g. Postmark, Resend)" className="rounded-full border border-white/60 bg-white px-4 py-2 text-[12.5px] text-ink" />
          <input value={form.emailFrom || ""} onChange={e => set({ ...form, emailFrom: e.target.value })} placeholder="From address" className="rounded-full border border-white/60 bg-white px-4 py-2 text-[12.5px] text-ink" />
          <button onClick={saveSettings} className="bg-navy text-white font-semibold text-[12.5px] px-4 py-2 rounded-full">Save delivery settings</button>
        </div>
      </div>
      <div className="flex justify-end"><AddBtn onClick={onNew}>New Template</AddBtn></div>
      <div className="space-y-3">
        {rows.map((r: any) => (
          <div key={r.id} className="bg-white rounded-2xl border border-sky/50 p-5 flex flex-wrap gap-3 items-start">
            <div className="flex-1 min-w-[220px]">
              <p className="font-semibold text-navy">{r.name} <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ml-1 ${r.audience === "admin" ? "bg-navy text-white" : "bg-sky-soft text-navy"}`}>{r.audience}</span></p>
              <p className="text-[12px] text-slate2 mt-1"><b>Subject:</b> {r.subject}</p>
              <p className="text-[12px] text-slate2 mt-0.5 line-clamp-2 whitespace-pre-line">{r.body}</p>
              <p className="text-[11px] text-lavender mt-1">Key: {r.key} · {r.enabled ? "Enabled" : "Disabled"}</p>
            </div>
            <RowActions onEdit={() => onEdit(r)} onDelete={() => onDelete(r.id)} />
          </div>
        ))}
      </div>
    </div>
  );
}
function TemplateForm({ v, set, save }: any) {
  const s = (k: string, val: any) => set({ ...v, [k]: val });
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4">
      <div className="grid sm:grid-cols-2 gap-4">
        <F label="Template name *"><input required value={v.name || ""} onChange={e => s("name", e.target.value)} className={inputCls} /></F>
        <F label="Template key *"><input required value={v.key || ""} onChange={e => s("key", e.target.value)} className={inputCls} placeholder="booking_confirmed" /></F>
        <F label="Audience"><select value={v.audience || "student"} onChange={e => s("audience", e.target.value)} className={inputCls}><option value="student">Student</option><option value="admin">Administrator</option></select></F>
        <label className="flex gap-2 text-sm font-semibold items-end pb-3"><input type="checkbox" checked={!!v.enabled} onChange={e => s("enabled", e.target.checked)} className={chk} />Enabled</label>
      </div>
      <F label="Subject"><input value={v.subject || ""} onChange={e => s("subject", e.target.value)} className={inputCls} /></F>
      <F label="Body — variables: {{firstName}} {{course}} {{date}} {{time}} {{reference}} {{total}}"><textarea rows={8} value={v.body || ""} onChange={e => s("body", e.target.value)} className={inputCls} /></F>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-7 py-3 rounded-full">Save Template</button>
    </form>
  );
}

function NotificationsSection({ rows, reload, notify }: any) {
  async function markRead(id: string) {
    await fetch("/api/cms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ entity: "notifications", action: "update", id, data: { read: true } }) });
    notify("Marked as read."); reload();
  }
  return (
    <div className="space-y-3 fade-up">
      <div className="flex justify-between items-center"><p className="text-sm text-slate2">Automated activity from bookings, inquiries, and account events.</p><button onClick={reload} className="text-sm font-semibold bg-white border border-sky px-4 py-2 rounded-full">Refresh</button></div>
      {rows.length === 0 ? <Empty t="No notifications yet. New bookings and inquiries will appear here." /> : rows.map((n: any) => (
        <div key={n.id} className={`bg-white rounded-2xl border p-5 ${n.read ? "border-sky/40" : "border-crimson/40 shadow-sm"}`}>
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-semibold text-navy flex items-center gap-2"><Bell size={14} className="text-crimson" />{n.title}</p>
              <p className="text-[13px] text-slate2 mt-1">{n.body}</p>
              <p className="text-[11px] text-lavender mt-1">{new Date(n.createdAt).toLocaleString()} · {n.kind}</p>
            </div>
            {!n.read && <button onClick={() => markRead(n.id)} className="h-fit text-[12px] font-semibold bg-navy text-white px-4 py-2 rounded-full">Mark read</button>}
          </div>
        </div>
      ))}
    </div>
  );
}

function StaffSection({ rows, me, reload, notify }: any) {
  async function setRole(id: string, role: string) {
    const res = await fetch("/api/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "role", id, role }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return alert(d.error || "Could not update role");
    notify(`Role updated to ${role}.`); reload();
  }
  async function remove(id: string) {
    if (!confirm("Delete this account? Their bookings remain but are detached from the login.")) return;
    const res = await fetch("/api/staff", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete", id }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return alert(d.error || "Could not delete account");
    notify("Account deleted."); reload();
  }
  return (
    <div className="space-y-4 fade-up">
      <div className="bg-sky-soft/70 border border-sky/60 rounded-2xl p-5 text-sm text-navy leading-relaxed">
        <b>Role-based access control.</b> Administrators manage the full platform. Staff can process bookings, inquiries, schedules, and content but cannot change settings, branding, staff roles, or delete records. Students only ever see their own account. Authorisation is enforced in the API, not just by hiding buttons.
      </div>
      <div className="bg-white rounded-[22px] border border-sky/50 overflow-x-auto">
        <table className="w-full text-sm min-w-[680px]">
          <thead><tr className="text-left text-[11px] uppercase tracking-wide text-lavender bg-mist">{["Name", "Email", "Role", "Joined", "Actions"].map(h => <th key={h} className="px-5 py-3.5">{h}</th>)}</tr></thead>
          <tbody>{rows.map((r: any) => (
            <tr key={r.id} className="border-t border-sky/30">
              <td className="px-5 py-3.5 font-semibold text-navy">{r.name}{me?.id === r.id && <span className="text-[10px] text-crimson ml-2">you</span>}</td>
              <td className="px-5 py-3.5">{r.email}</td>
              <td className="px-5 py-3.5">
                <select value={r.role} onChange={e => setRole(r.id, e.target.value)} className="rounded-full border border-sky text-[12px] font-semibold px-3 py-1.5 bg-white capitalize">
                  {["student", "staff", "admin"].map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </td>
              <td className="px-5 py-3.5 text-slate2 text-xs">{new Date(r.createdAt).toLocaleDateString()}</td>
              <td className="px-5 py-3.5"><button onClick={() => remove(r.id)} className="text-crimson text-[12px] font-semibold hover:underline">Delete</button></td>
            </tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}

function BrandingSection({ form, set, save }: any) {
  const s = (k: string, v: string) => set({ ...form, [k]: v });
  const colors: [string, string, string][] = [["brandBlue", "Primary light blue", "#B4C9E0"], ["brandNavy", "Deep navy", "#292F58"], ["brandPink", "Brand pink", "#E65B91"], ["brandLavender", "Lavender slate", "#7E819D"], ["brandBg", "Soft background", "#F4F6FA"]];
  return (
    <form onSubmit={e => { e.preventDefault(); save(); }} className="space-y-4 fade-up">
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Brand Assets</h3>
        <p className="text-sm text-slate2 mt-1">The original ANEW logo is preserved without modification. Upload a new file only when the owner supplies an official variation.</p>
        <div className="grid sm:grid-cols-[140px_1fr] gap-5 items-center mt-4">
          <div className="bg-mist rounded-xl p-3 grid place-items-center"><img src={form.logoUrl || "/brand/anew-mark.png"} alt="Current logo" className="w-24 h-24 object-contain" /></div>
          <div className="space-y-3">
            <F label="Logo URL"><input value={form.logoUrl || ""} onChange={e => s("logoUrl", e.target.value)} className={inputCls} /></F>
            <F label="Favicon URL"><input value={form.faviconUrl || ""} onChange={e => s("faviconUrl", e.target.value)} className={inputCls} placeholder="Defaults to logo" /></F>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Color Palette</h3>
        <p className="text-sm text-slate2 mt-1">These defaults come from the original ANEW brand. Changes apply site-wide immediately after saving.</p>
        <div className="grid sm:grid-cols-2 gap-4 mt-4">
          {colors.map(([key, label, def]) => (
            <div key={key} className="flex items-center gap-3">
              <input type="color" value={form[key] || def} onChange={e => s(key, e.target.value)} className="w-11 h-11 rounded-lg border border-sky/60 bg-white p-1" aria-label={label} />
              <div className="flex-1"><label className={labelCls}>{label}</label><input value={form[key] || def} onChange={e => s(key, e.target.value)} className="w-full rounded-lg border border-sky/70 px-3 py-2 text-xs font-mono" /></div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Typography & Buttons</h3>
        <div className="grid sm:grid-cols-2 gap-4 mt-3">
          <F label="Heading font"><select value={form.headingFont || "Playfair Display"} onChange={e => s("headingFont", e.target.value)} className={inputCls}>{["Playfair Display", "Georgia", "Inter"].map(f => <option key={f}>{f}</option>)}</select></F>
          <F label="Body font"><select value={form.bodyFont || "Inter"} onChange={e => s("bodyFont", e.target.value)} className={inputCls}>{["Inter", "system-ui"].map(f => <option key={f}>{f}</option>)}</select></F>
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          <span className="px-5 py-2.5 rounded-full bg-navy text-white text-sm font-semibold">Primary button</span>
          <span className="px-5 py-2.5 rounded-full bg-crimson text-white text-sm font-semibold">Accent button</span>
          <span className="px-5 py-2.5 rounded-full border border-sky text-navy text-sm font-semibold">Secondary button</span>
        </div>
      </div>
      <button className="bg-crimson hover:bg-crimson-dark text-white font-semibold px-8 py-3.5 rounded-full">Save Branding</button>
    </form>
  );
}

function SecuritySection({ user }: any) {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [msg, setMsg] = useState(""); const [err, setErr] = useState("");
  const [two, setTwo] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setMsg(""); setErr("");
    if (pw.next.length < 8) return setErr("Choose a password with at least 8 characters.");
    if (pw.next !== pw.confirm) return setErr("The new passwords do not match.");
    const res = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "changePassword", current: pw.current, next: pw.next }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) return setErr(d.error || "Could not update the password.");
    setMsg("Password updated."); setPw({ current: "", next: "", confirm: "" });
  }
  return (
    <div className="space-y-4 fade-up max-w-2xl">
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Account</h3>
        <p className="text-sm text-slate2 mt-1">{user?.name} · {user?.email}</p>
        <p className="text-[12.5px] text-slate2 mt-2">Role: <b className="text-ink capitalize">{user?.role}</b> · Sessions are stored in secure, HTTP-only cookies.</p>
      </div>
      <form onSubmit={submit} className="bg-white rounded-[22px] border border-sky/50 p-6 space-y-4">
        <h3 className="font-display text-xl text-navy">Change password</h3>
        <F label="Current password"><input type="password" value={pw.current} onChange={e => setPw({ ...pw, current: e.target.value })} className={inputCls} /></F>
        <div className="grid sm:grid-cols-2 gap-4">
          <F label="New password"><input type="password" value={pw.next} onChange={e => setPw({ ...pw, next: e.target.value })} className={inputCls} /></F>
          <F label="Confirm new password"><input type="password" value={pw.confirm} onChange={e => setPw({ ...pw, confirm: e.target.value })} className={inputCls} /></F>
        </div>
        {msg && <p className="text-sm font-medium text-emerald-700 bg-emerald-50 rounded-xl px-4 py-3">{msg}</p>}
        {err && <p className="text-sm font-medium text-crimson bg-softred rounded-xl px-4 py-3">{err}</p>}
        <button className="bg-navy hover:bg-crimson text-white font-semibold px-6 py-3 rounded-full text-sm">Update Password</button>
      </form>
      <div className="bg-white rounded-[22px] border border-sky/50 p-6">
        <h3 className="font-display text-xl text-navy">Security posture</h3>
        <div className="mt-3 space-y-2 text-[13px] text-slate2">
          {[
            ["Passwords hashed at rest", true], ["Role-based server-side authorisation", true], ["Audit logging of admin actions", true],
            ["Two-factor authentication", false], ["Configured email delivery for alerts", false],
          ].map(([label, ok]: any) => <p key={label} className="flex items-center gap-2"><span className={`w-2 h-2 rounded-full ${ok ? "bg-emerald-500" : "bg-amber-500"}`} />{label} — <b className={ok ? "text-emerald-700" : "text-amber-700"}>{ok ? "active" : "not configured"}</b></p>)}
        </div>
        <p className="text-[12px] text-slate2 mt-3">Two-factor authentication and outbound email require provider configuration; they are intentionally reported as not configured rather than simulated.</p>
      </div>
    </div>
  );
}
