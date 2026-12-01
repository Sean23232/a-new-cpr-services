"use client";
import { useCart } from "@/components/CartContext";
import Link from "next/link";
import { money } from "@/lib/utils";
import { Trash2, ArrowRight, ShoppingCart, CalendarDays } from "lucide-react";
import { useEffect, useState } from "react";

export default function CartPage() {
  const { items, remove, setAttendees } = useCart();
  const [taxRate, setTaxRate] = useState(0.0975);
  useEffect(() => { fetch("/api/cms?entity=settings").then(r => r.json()).then(d => { const r = parseFloat(d.settings?.taxRate || "0.0975"); if (!isNaN(r)) setTaxRate(r); }).catch(() => {}); }, []);
  const subtotal = items.reduce((a, i) => a + i.priceCents * i.attendees, 0);
  const tax = Math.round(subtotal * taxRate);
  return (
    <div className="bg-mist min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h1 className="font-display text-4xl text-navy flex items-center gap-3"><ShoppingCart className="text-crimson" size={34} /> Your Cart</h1>
        {items.length === 0 ? (
          <div className="bg-white rounded-[24px] border border-sky/60 text-center py-16 px-6 mt-8">
            <span className="w-16 h-16 mx-auto rounded-full bg-softred text-crimson grid place-items-center"><ShoppingCart size={28} /></span>
            <h2 className="font-display text-2xl text-navy mt-4">Your cart is empty</h2>
            <p className="text-slate2 mt-2">Browse training programs and add a class to get started.</p>
            <Link href="/training" className="inline-flex items-center gap-2 bg-crimson text-white font-bold px-7 py-3.5 rounded-full mt-6">Explore Training <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1fr_360px] gap-6 mt-8 items-start">
            <div className="space-y-4">
              {items.map((i, idx) => (
                <div key={idx} className="bg-white rounded-[22px] border border-sky/50 p-5 flex gap-4 fade-up">
                  <img src={i.image} alt={i.title} className="w-24 h-24 rounded-2xl object-cover shrink-0 hidden sm:block" />
                  <div className="flex-1 min-w-0">
                    <Link href={`/training/${i.slug}`} className="font-display text-navy hover:text-crimson leading-snug block">{i.title}</Link>
                    <p className="flex items-center gap-1.5 text-sm text-slate2 mt-1"><CalendarDays size={14} className="text-crimson" />{new Date(i.date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })} · {i.time}</p>
                    <div className="flex items-center gap-3 mt-3 flex-wrap">
                      <span className="flex items-center gap-2">
                        <button onClick={() => setAttendees(idx, i.attendees - 1)} className="w-8 h-8 rounded-full border border-sky/60 font-bold hover:border-crimson">−</button>
                        <span className="font-bold w-6 text-center">{i.attendees}</span>
                        <button onClick={() => setAttendees(idx, i.attendees + 1)} className="w-8 h-8 rounded-full border border-sky/60 font-bold hover:border-crimson">+</button>
                      </span>
                      <span className="text-xs text-slate2">attendees · {money(i.priceCents)} each</span>
                      <button onClick={() => remove(idx)} className="ml-auto text-crimson text-sm font-bold inline-flex items-center gap-1 hover:underline"><Trash2 size={15} /> Remove</button>
                    </div>
                  </div>
                  <p className="font-display text-navy shrink-0">{money(i.priceCents * i.attendees)}</p>
                </div>
              ))}
              <Link href="/training" className="inline-flex items-center gap-1.5 font-bold text-crimson text-sm">← Continue shopping</Link>
            </div>
            <aside className="bg-navy text-white rounded-[22px] p-7 lg:sticky lg:top-24">
              <h3 className="font-display text-lg">Order Summary</h3>
              <div className="space-y-2.5 text-sm mt-5 text-slate-300">
                <p className="flex justify-between"><span>Subtotal</span><span className="text-white font-semibold">{money(subtotal)}</span></p>
                <p className="flex justify-between"><span>Estimated tax ({(taxRate * 100).toFixed(2)}%)</span><span className="text-white font-semibold">{money(tax)}</span></p>
                <p className="border-t border-white/15 pt-3 flex justify-between text-base"><span className="font-bold text-white">Total</span><span className="font-display text-xl">{money(subtotal + tax)}</span></p>
              </div>
              <Link href="/checkout" className="block text-center bg-crimson hover:bg-crimson-dark text-white font-semibold py-3.5 rounded-full mt-6 transition">Proceed to Checkout</Link>
              <p className="text-[12px] text-slate-400 leading-relaxed mt-4 text-center">Online payment is not yet configured — checkout submits a registration request held as pending confirmation. No card details are collected.</p>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
