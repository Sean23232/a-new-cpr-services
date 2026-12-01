"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type CartItem = { courseId: string; slug: string; title: string; sessionId: string; date: string; time: string; priceCents: number; attendees: number; image: string };
type Ctx = { items: CartItem[]; add: (i: CartItem) => void; remove: (idx: number) => void; setAttendees: (idx: number, n: number) => void; clear: () => void; count: number };
const CartCtx = createContext<Ctx>({ items: [], add: () => {}, remove: () => {}, setAttendees: () => {}, clear: () => {}, count: 0 });
export const useCart = () => useContext(CartCtx);
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  useEffect(() => { try { setItems(JSON.parse(localStorage.getItem("anew_cart") || "[]")); } catch {} }, []);
  useEffect(() => { localStorage.setItem("anew_cart", JSON.stringify(items)); }, [items]);
  const add = (i: CartItem) => setItems(prev => {
    const ex = prev.findIndex(x => x.sessionId === i.sessionId && x.courseId === i.courseId);
    if (ex >= 0) { const c = [...prev]; c[ex] = { ...c[ex], attendees: c[ex].attendees + i.attendees }; return c; }
    return [...prev, i];
  });
  return <CartCtx.Provider value={{ items, add, remove: (idx) => setItems(items.filter((_, i) => i !== idx)), setAttendees: (idx, n) => setItems(items.map((x, i) => i === idx ? { ...x, attendees: Math.max(1, n) } : x)), clear: () => setItems([]), count: items.reduce((a, b) => a + b.attendees, 0) }}>{children}</CartCtx.Provider>;
}
