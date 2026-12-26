"use client";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Loader from "./Loader";
import { API } from "@/lib/api";
export function Custom({ materials }: { materials: string[] }) {
  const router = useRouter();
  return <form onSubmit={e => { e.preventDefault(); const d = new FormData(e.currentTarget); sessionStorage.setItem("ramya-note", `Custom order\nMaterial: ${d.get("m")}\nQuantity: ${d.get("n")}\nDetails: ${d.get("d")}`); router.push("/contact"); }}>
    <fieldset className="chips"><legend>Material</legend>{materials.map((m, i) => <label key={m}><input type="radio" name="m" value={m} defaultChecked={!i} />{m}</label>)}</fieldset>
    <label>Approximate quantity<input name="n" type="number" min={1} required /></label>
    <label>Size, finish, colour or packing ideas<input name="d" /></label>
    <button className="solid">Continue to enquiry</button>
  </form>;
}
export function Track() {
  const [r, setR] = useState<{ status?: string; note?: string; updated?: string; error?: string }>({}); const [busy, setBusy] = useState(false);
  async function check(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); setR({}); setBusy(true);
    try { setR(await (await fetch(API, { method: "POST", body: JSON.stringify({ action: "track", ...d }) })).json()); } catch { setR({ error: "Could not check just now." }); }
    setBusy(false);
  }
  return <><form onSubmit={check}><label>Reference<input name="ref" required placeholder="RAE-XXXXXXXX" /></label><label>Email<input name="email" type="email" required /></label><button className="solid" disabled={busy}>Check status</button></form>
    <div role="status">{busy && <Loader />}{r.error}{r.status && <div className="panel"><h2>{r.status}</h2><p>{r.note}</p><p>Last updated {r.updated}</p></div>}</div></>;
}
