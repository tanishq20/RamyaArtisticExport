"use client";
import { useState } from "react";
export default function Tabs({ items }: { items: string[][] }) {
  const [on, setOn] = useState(0); const [title, text] = items[on] ?? items[0];
  return <div className="tabs"><div className="keys">{items.map(([t], i) => <button key={t} aria-pressed={i === on} onClick={() => setOn(i)}>{t}</button>)}</div><div className="panel" key={on}><h2>{title}</h2><p>{text}</p></div></div>;
}
