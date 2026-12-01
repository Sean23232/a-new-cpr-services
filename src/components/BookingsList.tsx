"use client";
import { useEffect, useState } from "react";
import { money } from "@/lib/utils";
import { CalendarDays, Clock, RotateCcw, XCircle } from "lucide-react";

const statusStyle: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800", confirmed: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-700", cancel_requested: "bg-amber-100 text-amber-800",
  reschedule_requested: "bg-blue-100 text-blue-800", completed: "bg-slate-200 text-slate-700",
};
const statusLabel: Record<string, string> = {
  pending: "Pending confirmation", confirmed: "Confirmed", cancelled: "Cancelled",
  cancel_requested: "Cancellation requested", reschedule_requested: "Reschedule requested", completed: "Completed",
};

export default function BookingsList() {
  const [rows, setRows] = useState<any[]>([]); const [loading, setLoading] = useState(true); const [msg, setMsg] = useState("");
  async function load() { const r = await fetch("/api/bookings?mine=1"); const d = await r.json(); setRows(d.bookings || []); setLoading(false); }
  useEffect(() => { load(); }, []);
  async function requestChange(id: string, kind: "cancel" | "reschedule") {
    if (!confirm(kind === "cancel" ? "Request cancellation of this booking?" : "Request rescheduling of this booking? ANEW will follow up with new options.")) return;
    const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "requestChange", id, kind, note: kind === "cancel" ? "Cancellation requested from student account" : "Rescheduling requested from student account" }) });
    if (res.ok) { setMsg("Your request was sent to the ANEW team."); load(); }
  }
  if (loading) return <div className="bg-white rounded-[22px] border border-sky/50 p-10 text-center text-slate2">Loading your bookings…</div>;
  if (!rows.length) return (
    <div className="bg-white rounded-[22px] border border-sky/50 p-10 text-center">
      <CalendarDays className="mx-auto text-crimson" size={36} />
      <h3 className="font-display text-xl text-navy mt-3">No bookings yet</h3>
      <p className="text-slate2 text-sm mt-1.5">When you book a class, it will appear here with your reference number and status.</p>
      <a href="/training" className="inline-block bg-navy text-white font-semibold text-sm px-6 py-3 rounded-full mt-5">Explore Classes</a>
    </div>
  );
  return (
    <div className="space-y-4">
      {msg && <p className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium rounded-xl px-4 py-3">{msg}</p>}
      {rows.map(b => (
        <article key={b.id} className="bg-white rounded-[22px] border border-sky/50 p-6">
          <div className="flex flex-wrap justify-between gap-3">
            <div>
              <p className="font-mono text-sm font-bold text-crimson">{b.ref}</p>
              <h3 className="font-display text-lg text-navy mt-1">{b.courseTitle}</h3>
              <p className="text-sm text-slate2 mt-1 flex items-center gap-1.5"><CalendarDays size={14} />Booking created {new Date(b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} · {b.attendees} attendee(s) · {money(b.totalCents)}</p>
            </div>
            <span className={`h-fit text-xs font-bold px-3 py-1.5 rounded-full ${statusStyle[b.status] || "bg-slate-100 text-slate-700"}`}>{statusLabel[b.status] || b.status}</span>
          </div>
          <p className="text-xs text-slate2 mt-3">Payment: <b className="text-ink">{b.paymentStatus === "pending" ? "Pending — registration-request mode, nothing charged online" : b.paymentStatus}</b>{b.courseSlug && <> · <a href={`/training/${b.courseSlug}`} className="text-crimson font-bold underline underline-offset-2">View course</a></>}</p>
          {!["cancelled", "completed", "cancel_requested"].includes(b.status) && (
            <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-sky/30">
              <button onClick={() => requestChange(b.id, "reschedule")} className="inline-flex items-center gap-1.5 border border-sky text-navy hover:border-navy text-sm font-semibold px-4 py-2 rounded-full transition"><RotateCcw size={14} /> Request Reschedule</button>
              <button onClick={() => requestChange(b.id, "cancel")} className="inline-flex items-center gap-1.5 border border-red-200 text-crimson hover:bg-softred text-sm font-bold px-4 py-2 rounded-full transition"><XCircle size={14} /> Request Cancellation</button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
}
