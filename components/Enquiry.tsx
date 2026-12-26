"use client";
import { FormEvent, useEffect, useState } from "react";
import { API } from "@/lib/api";
import Loader from "./Loader";
import { useShortlist } from "./useShortlist";
const FIELDS = [["name","Your name","text",80],["company","Company","text",100],["email","Email","email",120],["country","Country","text",60]] as const;
export default function Enquiry({ names, shortlist = false }: { names: Record<string, string>; shortlist?: boolean }) {
  const { ready, list, toggle, clear } = useShortlist(); const [qty, setQty] = useState<Record<string, string>>({}); const [msg, setMsg] = useState("");
  const [mine, setMine] = useState<Record<string, string>>({}); const [sent, setSent] = useState(false);
  const picked = list.filter(id => names[id]);
  useEffect(() => {
    setMsg(sessionStorage.getItem("ramya-note") || (shortlist ? "Please send me a quote for my shortlist." : ""));
    try { setMine(JSON.parse(localStorage.getItem("ramya-me") || "{}")); } catch {}
    try { setQty(JSON.parse(localStorage.getItem("ramya-qty") || "{}")); } catch {}
  }, [shortlist]);
  const setAmount = (id: string, v: string) => { const next = { ...qty, [id]: v }; setQty(next); try { localStorage.setItem("ramya-qty", JSON.stringify(next)); } catch {} }; const [status, setStatus] = useState(""); const [busy, setBusy] = useState(false);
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
      else {
        const me = { name: d.name, company: d.company, email: d.email, country: d.country };
        setMine(me); setSent(true);
        try { localStorage.setItem("ramya-me", JSON.stringify(me)); sessionStorage.setItem("ramya-track", JSON.stringify({ ref: r.ref, email: d.email })); } catch {}
        form.reset(); clear(); setMsg(""); sessionStorage.removeItem("ramya-note"); setStatus(`Enquiry received. Your reference is ${r.ref}.`); }
    } catch { setStatus("We could not confirm that it arrived. Please try again or call us."); }
    setBusy(false);
  }
  const form = (
    <form onSubmit={send} id="enq">
      {FIELDS.map(([n, label, type, max]) => <label key={n}>{label}<input key={mine[n]} defaultValue={mine[n]} name={n} type={type} maxLength={max} required={n !== "company"} /></label>)}
      {!shortlist && picked.length > 0 && <p className="picked">Shortlisted: {picked.map(id => names[id]).join(", ")}. <a href="/shortlist">Edit shortlist</a></p>}
      <label>Requirement and quantities<textarea name="msg" value={msg} onChange={e => setMsg(e.target.value)} rows={6} maxLength={2500} required /></label>
      <input name="website" hidden tabIndex={-1} autoComplete="off" />
      <div className="row"><button className="solid" disabled={busy}>{busy && <i className="spin" />}{busy ? "Sending..." : "Send enquiry"}</button><button value="wa">Send on WhatsApp</button><a className="btn" href="/track">Track an earlier enquiry</a></div>
      <p role="status">{status}</p>
      {sent && <a className="btn solid" href="/track">Track this enquiry</a>}
      {mine.email && <button type="button" onClick={() => { try { localStorage.removeItem("ramya-me"); } catch {} setMine({}); }}>Forget my details</button>}
    </form>
  );
  if (!shortlist) return form;
  if (!ready) return <Loader />;
  if (!picked.length && !status) return <><p>Your shortlist is empty. Add products to request a quote.</p><a className="btn solid" href="/products">Browse products</a></>;
  return (
    <div className="split">
      <div>
        {picked.map(id => (
          <div className="line" key={id}>
            <h3>{names[id]}</h3>
            <input type="number" min={1} placeholder="Qty" aria-label={"Quantity of " + names[id]} value={qty[id] || ""} onChange={e => setAmount(id, e.target.value)} />
            <button type="button" onClick={() => toggle(id)}>Remove</button>
          </div>
        ))}
        <p className="more"><a className="btn" href="/products">Add more products</a></p>
      </div>
      {form}
    </div>
  );
}
