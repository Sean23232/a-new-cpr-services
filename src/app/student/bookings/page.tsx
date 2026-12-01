"use client";
import AccountShell, { useStudent } from "@/components/AccountShell";
import BookingsList from "@/components/BookingsList";
export default function Page() {
  const { user, loading } = useStudent();
  if (loading) return <div className="bg-mist min-h-screen grid place-items-center text-slate2 font-medium">Loading…</div>;
  if (!user) return null;
  return (
    <AccountShell user={user}>
      <h1 className="font-display text-[32px] text-navy mb-1">My Bookings</h1>
      <p className="text-slate2 mb-6 text-[14px]">Booking history, registration status, payment status, and change requests.</p>
      <BookingsList />
    </AccountShell>
  );
}
