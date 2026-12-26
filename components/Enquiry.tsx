"use client";
import { FormEvent, useEffect, useState } from "react";
import { API } from "@/lib/api";
import { useShortlist } from "./useShortlist";
const FIELDS = [["name","Your name","text",80],["company","Company","text",100],["email","Email","email",120],["country","Country","text",60]] as const;
export default function Enquiry({ names }: { names: Record<string, string> }) {
  const { list, toggle, clear } = useShortlist(); const [qty, setQty] = useState<Record<string, string>>({}); const [msg, setMsg] = useState("");
  useEffect(() => { setMsg(sessionStorage.getItem("ramya-note") || ""); }, []); const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const chosen = list.filter(id => names[id]).map(id => names[id] + (qty[id] ? ` x ${qty[id]}` : ""));
    if (chosen.length) d.msg += `\n\nProducts:\n${chosen.join("\n")}`;
    if ((e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") === "wa") {
      window.open("https://wa.me/919891418062?text=" + encodeURIComponent(`Name: ${d.name}\nEmail: ${d.email}\nCountry: ${d.country}\n\n${d.msg}`), "_blank", "noopener");
      setStatus("Press send in WhatsApp to deliver it."); return;
    }
    setBusy(true); setStatus("Sending...");
    try {
      const r = await (await fetch(API, { method: "POST", body: JSON.stringify(d), signal: AbortSignal.timeout(25000) })).json();
      if (!r.ok) setStatus(r.error);
      else { form.reset(); clear(); setMsg(""); sessionStorage.removeItem("ramya-note"); setStatus(`Enquiry received. Your reference is ${r.ref}.`); }
    } catch { setStatus("We could not confirm that it arrived. Please try again or call us."); }
    setBusy(false);
  }
  return (
    <form onSubmit={send} id="enq">
      {FIELDS.map(([n, label, type, max]) => <label key={n}>{label}<input name={n} type={type} maxLength={max} required={n !== "company"} /></label>)}
      {list.filter(id => names[id]).map(id => <div className="line" key={id}><h3>{names[id]}</h3><input type="number" min={1} placeholder="Qty" aria-label={"Quantity of " + names[id]} value={qty[id] || ""} onChange={e => setQty({ ...qty, [id]: e.target.value })} /><button type="button" onClick={() => toggle(id)}>Remove</button></div>)}
      <label>Requirement and quantities<textarea name="msg" value={msg} onChange={e => setMsg(e.target.value)} rows={6} maxLength={2500} required /></label>
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      <div className="row"><button className="solid" disabled={busy}>Send enquiry</button><button value="wa">Send on WhatsApp</button><a href="/track">Track an earlier enquiry</a></div>
      <p role="status">{status}</p>
    </form>
  );
}
