"use client";
import { useState } from "react";
export type Quote = { currency: string; days: string; terms: string; items: { name: string; qty: string; price: string }[] };
const blank = { name: "", qty: "", price: "" };
export default function QuoteForm({ msg, busy, send, close }: { msg: string; busy: boolean; send: (q: Quote) => void; close: () => void }) {
  const [q, setQ] = useState<Quote>(() => {
    const list = msg.split("Products:")[1]?.trim().split("\n") ?? [];
    return { currency: "USD", days: "15", terms: "", items: list.length ? list.map(l => { const [name, qty = ""] = l.split(" x "); return { name, qty, price: "" }; }) : [blank] };
  });
  const total = q.items.reduce((a, x) => a + (Number(x.qty) * Number(x.price) || 0), 0);
  const edit = (i: number, k: keyof typeof blank, v: string) => setQ({ ...q, items: q.items.map((x, j) => j === i ? { ...x, [k]: v } : x) });
  return (
    <form className="card" onSubmit={e => { e.preventDefault(); if (confirm(`Email this quotation (${q.currency} ${total.toFixed(2)}) to the customer?`)) send(q); }}>
      <h2>Quotation</h2>
      {q.items.map((x, i) => <div className="fields" key={i}>
        <input placeholder="Item" aria-label="Item" required value={x.name} onChange={e => edit(i, "name", e.target.value)} />
        <input placeholder="Quantity" aria-label="Quantity" type="number" min={1} required value={x.qty} onChange={e => edit(i, "qty", e.target.value)} />
        <input placeholder="Unit price" aria-label="Unit price" type="number" min={0.01} step="any" required value={x.price} onChange={e => edit(i, "price", e.target.value)} />
        <button type="button" className="red" onClick={() => setQ({ ...q, items: q.items.filter((_, j) => j !== i) })}>Remove</button>
      </div>)}
      <div className="row bar"><button type="button" onClick={() => setQ({ ...q, items: [...q.items, blank] })}>Add item</button><b>Total: {q.currency} {total.toFixed(2)}</b></div>
      <label>Currency<input maxLength={5} value={q.currency} onChange={e => setQ({ ...q, currency: e.target.value.toUpperCase() })} /></label>
      <label>Valid for (days)<input type="number" min={1} value={q.days} onChange={e => setQ({ ...q, days: e.target.value })} /></label>
      <label>Payment, delivery and other terms<textarea value={q.terms} onChange={e => setQ({ ...q, terms: e.target.value })} /></label>
      <div className="row"><button className="main" disabled={busy || !q.items.length}>Email PDF quotation</button><button type="button" onClick={close}>Cancel</button></div>
    </form>
  );
}
