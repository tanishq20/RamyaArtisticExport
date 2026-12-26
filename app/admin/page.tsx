"use client";
import { FormEvent, useState } from "react";
import { API } from "@/lib/api";
import { PRODUCTS, type Content, type Product } from "@/lib/content";

type Enq = Record<"ref"|"date"|"name"|"company"|"email"|"country"|"msg"|"status"|"note", string>;
const TABS = ["Dashboard","Products","Enquiries","Content","Settings"];
const LISTS = [["materials","Custom order materials (one per line)"],["countries","Countries (one per line)"],["fairs","Fairs: name | place | date | booth"],["about","About tiles: title | text"],["quality","Quality steps: title | text"],["company","Company details: label | value"]] as const;
const PAGES = [["about","About us"],["products","Products"],["custom","Custom orders"],["infrastructure","Infrastructure"],["quality","Quality"],["fairs","Fairs"],["markets","Buyers"]];
function download(name: string, text: string) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); }

function EnquiryCard({ q, statuses, update, remove }: { q: Enq; statuses: string[]; update: (s: string, n: string) => void; remove: () => void }) {
  const [status, setStatus] = useState(q.status); const [note, setNote] = useState(q.note || "");
  return <div className="card"><h3>{q.name} <span className="tag">{q.status}</span></h3><div>{q.ref} · {q.date} · {q.company} {q.country}</div><a href={"mailto:" + q.email}>{q.email}</a><p style={{ whiteSpace: "pre-wrap" }}>{q.msg}</p>
    <div className="row">{statuses.map(s => <button key={s} aria-pressed={s === status} onClick={() => setStatus(s)}>{s}</button>)}</div>
    <label>Note to customer<input value={note} onChange={e => setNote(e.target.value)} /></label>
    <div className="row"><button className="main" onClick={() => update(status, note)}>Update and email</button><button className="red" onClick={() => confirm("Delete this enquiry?") && remove()}>Delete</button></div></div>;
}

export default function Admin() {
  const [pw, setPw] = useState(""); const [data, setData] = useState<Content | null>(null);
  const [enq, setEnq] = useState<Enq[]>([]); const [statuses, setStatuses] = useState<string[]>([]);
  const [tab, setTab] = useState(TABS[0]); const [busy, setBusy] = useState(""); const [note, setNote] = useState("");
  const [query, setQuery] = useState(""); const [filter, setFilter] = useState("All"); const [edit, setEdit] = useState<string | null>(null); const [dirty, setDirty] = useState(false);

  async function call(action: string, more = {}) { const r = await (await fetch(API, { method: "POST", body: JSON.stringify({ action, pw, ...more }) })).json(); if (!r.ok) throw Error(r.error); return r; }
  async function run(label: string, fn: () => Promise<void>) { setBusy(label); setNote(""); try { await fn(); } catch (e) { setNote((e as Error).message); } setBusy(""); }
  const load = () => run("Loading...", async () => { const r = await call("adminGet"); if (!dirty) setData({ products: PRODUCTS, ...r.content }); setEnq(r.enquiries); setStatuses(r.statuses); });
  const loader = busy && <div id="load"><i />{busy}</div>;

  if (!data) return <>{loader}<form id="login" className="card" onSubmit={(e: FormEvent) => { e.preventDefault(); load(); }}><h1>Ramya's Admin</h1><label>Password<input type="password" required value={pw} onChange={e => setPw(e.target.value)} /></label><button className="main">Sign in</button><p role="status">{note}</p></form></>;

  const products = data.products ?? [];
  const change = (patch: Content) => { setData({ ...data, ...patch }); setDirty(true); };
  const setProduct = (id: string, patch: Partial<Product>) => change({ products: products.map(p => p.id === id ? { ...p, ...patch } : p) });
  const addProduct = (from?: Product) => { const id = "p" + Date.now().toString(36); change({ products: [{ cat: "Other", text: "", ...from, id, name: from ? from.name + " copy" : "New product", hidden: true }, ...products] }); setEdit(id); };
  const up = (i: number) => { const a = [...products]; [a[i - 1], a[i]] = [a[i], a[i - 1]]; change({ products: a }); };
  const shown = enq.filter(q => (filter === "All" || q.status === filter) && Object.values(q).join(" ").toLowerCase().includes(query.toLowerCase()));
  const card = (q: Enq) => <EnquiryCard key={q.ref} q={q} statuses={statuses}
    update={(status, n) => run("Updating...", async () => { const r = await call("setStatus", { ref: q.ref, status, note: n }); setEnq(enq.map(x => x.ref === q.ref ? { ...x, status, note: n } : x)); setNote(r.emailed ? "Customer emailed." : "Saved. No email sent."); })}
    remove={() => run("Deleting...", async () => { await call("trash", { ref: q.ref }); setEnq(enq.filter(x => x.ref !== q.ref)); })} />;
  const csv = () => { const keys = ["ref","date","name","company","email","country","status","note","msg"] as const; const cell = (v = "") => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; download("enquiries.csv", "\ufeff" + [keys.map(k => cell(k)), ...shown.map(q => keys.map(k => cell(String(q[k] ?? ""))))].map(r => r.join(",")).join("\n")); };
  async function photo(p: Product, file?: File) {
    if (!file || (p.photos?.length ?? 0) >= 4) return;
    await run("Uploading photo...", async () => { const bm = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bm.width, bm.height)), c = document.createElement("canvas"); c.width = bm.width * k; c.height = bm.height * k; c.getContext("2d")!.drawImage(bm, 0, 0, c.width, c.height); const r = await call("upload", { image: c.toDataURL("image/jpeg", 0.82) }); setProduct(p.id, { photos: [...(p.photos ?? []), r.url] }); });
  }
  const current = products.find(p => p.id === edit);
  const search = <input type="search" placeholder="Search" aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />;
  const stats: [number, string][] = [[enq.length, "Recent enquiries"], [enq.filter(q => q.status === "Received").length, "Waiting for review"], [products.filter(p => !p.hidden).length, "Live products"], [products.filter(p => !p.photos?.length).length, "Without photos"]];

  return <div id="app">{loader}
    <nav><b>Ramya's Admin</b>{TABS.map(t => <button key={t} aria-pressed={t === tab} onClick={() => { setTab(t); setQuery(""); }}>{t}</button>)}<button onClick={() => location.reload()}>Sign out</button></nav>
    <div><header><h2>{tab}</h2>{dirty && <span className="tag">Unsaved changes</span>}<button onClick={load}>Refresh</button><a className="btn" href="/" target="_blank">View site</a><button className="main" onClick={() => run("Publishing...", async () => { await call("save", { content: data }); setDirty(false); setNote("Published."); })}>Publish</button></header>
      <main>
        {note && <p id="toast" role="status" onClick={() => setNote("")}>{note}</p>}
        {tab === "Dashboard" && <><div className="grid">{stats.map(([n, l]) => <div className="card stat" key={l}><b>{n}</b>{l}</div>)}</div><div className="card"><h3>By status</h3>{statuses.map(s => <div key={s}>{s}: {enq.filter(q => q.status === s).length}</div>)}</div>{enq.slice(0, 3).map(card)}</>}
        {tab === "Products" && <><div className="row"><button className="main" onClick={() => addProduct()}>Add product</button></div>{search}<div className="grid">{products.map((p, i) => (p.name + p.cat).toLowerCase().includes(query.toLowerCase()) && <div className="card" key={p.id}>{p.photos?.[0] ? <img className="thumb" src={p.photos[0]} alt="" /> : <div className="thumb" />}<h3>{p.name}</h3><div>{p.cat} <span className="tag">{p.hidden ? "Hidden" : "Live"}</span></div><div className="row"><button onClick={() => setEdit(p.id)}>Edit</button><button onClick={() => setProduct(p.id, { hidden: !p.hidden })}>{p.hidden ? "Show" : "Hide"}</button><button onClick={() => addProduct(p)}>Copy</button>{i > 0 && <button onClick={() => up(i)}>Move up</button>}</div></div>)}</div></>}
        {tab === "Enquiries" && <>{search}<div className="row">{["All", ...statuses].map(s => <button key={s} aria-pressed={s === filter} onClick={() => setFilter(s)}>{s}</button>)}<button onClick={csv}>Export CSV</button></div>{shown.length ? shown.map(card) : <p className="card">No matching enquiries.</p>}</>}
        {tab === "Content" && <><div className="card">{([["banner","Announcement bar"],["heroTitle","Home headline"],["heroText","Home intro"]] as const).map(([k, l]) => <label key={k}>{l}<input value={data[k] ?? ""} onChange={e => change({ [k]: e.target.value })} /></label>)}</div>
          <div className="grid">{LISTS.map(([k, l]) => { const plain = k === "materials" || k === "countries"; return <label className="card" key={k}>{l}<textarea defaultValue={(data[k] ?? []).map(x => Array.isArray(x) ? x.join(" | ") : x).join("\n")} onChange={e => { const lines = e.target.value.split("\n").map(x => x.trim()).filter(Boolean); change({ [k]: plain ? lines : lines.map(x => x.split("|").map(y => y.trim())) }); }} /></label>; })}</div></>}
        {tab === "Settings" && <><div className="card"><h3>Pages shown</h3>{PAGES.map(([k, n]) => <p key={k}><label><input type="checkbox" checked={!data.hiddenPages?.includes(k)} onChange={e => change({ hiddenPages: e.target.checked ? (data.hiddenPages ?? []).filter(x => x !== k) : [...(data.hiddenPages ?? []), k] })} />{n}</label></p>)}</div>
          <div className="card"><h3>Backup</h3><button onClick={() => download("ramya-backup.json", JSON.stringify(data))}>Download backup</button><label>Restore<input type="file" accept=".json" onChange={async e => { try { const c = JSON.parse(await e.target.files![0].text()); if (!Array.isArray(c.products)) throw Error(); setData(c); setDirty(true); setNote("Restored. Press Publish."); } catch { setNote("Not a website backup."); } }} /></label></div></>}
      </main></div>
    {current && <dialog ref={d => { if (d && !d.open) d.showModal(); }} onClose={() => setEdit(null)}><h2>Edit product</h2>
      {([["name","Name"],["cat","Category"],["text","Description"]] as const).map(([k, l]) => <label key={k}>{l}<input value={current[k]} onChange={e => setProduct(current.id, { [k]: e.target.value })} /></label>)}
      <div className="row">{current.photos?.map(u => <span key={u}><img className="ph" src={u} alt="" /><br /><button onClick={() => setProduct(current.id, { photos: current.photos!.filter(x => x !== u) })}>Remove</button></span>)}</div>
      <label>Add photo (up to 4)<input type="file" accept="image/*" onChange={e => photo(current, e.target.files?.[0])} /></label>
      <div className="row"><button className="main" onClick={() => setEdit(null)}>Done</button><button className="red" onClick={() => { if (confirm("Delete this product?")) { change({ products: products.filter(p => p.id !== current.id) }); setEdit(null); } }}>Delete product</button></div></dialog>}
  </div>;
}
