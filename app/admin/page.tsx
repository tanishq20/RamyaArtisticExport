"use client";
import { FormEvent, ReactNode, useEffect, useState } from "react";
import { API } from "@/lib/api";
import { PRODUCTS, type Content, type Product } from "@/lib/content";

type Enq = Record<"ref"|"date"|"name"|"company"|"email"|"country"|"msg"|"status"|"note", string>;
type Ask = { text: string; yes: () => void } | null;
const TABS = ["Dashboard","Enquiries","Products","Content","Settings"];
const PAGES = [["about","About us"],["products","Products"],["custom","Custom orders"],["infrastructure","Infrastructure"],["quality","Quality"],["fairs","Fairs"],["markets","Buyers"]];
const TABLES = [["fairs","Fairs and exhibitions",["Name","Place","Date","Booth"]],["about","About tiles (empty keeps the standard ones)",["Title","Text"]],["quality","Quality steps (empty keeps the standard ones)",["Title","Text"]],["company","Company details",["Label","Number or value"]]] as const;
const NOTES = ["We are preparing your quotation.","Please share your required quantity and delivery country.","Your sample is ready for approval."];
const save = (name: string, text: string) => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); };
const modal = (d: HTMLDialogElement | null) => { if (d && !d.open) d.showModal(); };

const age = (date: string) => Math.floor((Date.now() - Date.parse(date)) / 864e5) || 0;
function Detail({ q, statuses, busy, update, remove }: { q: Enq; statuses: string[]; busy: boolean; update: (s: string, n: string) => void; remove: () => void }) {
  const [status, setStatus] = useState(q.status); const [note, setNote] = useState(q.note || "");
  const next = statuses[statuses.indexOf(q.status) + 1];
  return <div className="card">
    <h2>{q.name} <span className="chip">{q.status}</span></h2><p className="muted">{q.ref} · {q.date} · {[q.company, q.country].filter(Boolean).join(", ")}</p>
    <div className="row bar"><a className="btn" href={`mailto:${q.email}?subject=${encodeURIComponent("Your enquiry " + q.ref)}`}>Reply to {q.email}</a></div>
    <p className="card" style={{ whiteSpace: "pre-wrap" }}>{q.msg}</p>
    <h3>Status</h3><div className="row bar">{statuses.map(s => <button key={s} aria-pressed={s === status} onClick={() => setStatus(s)}>{s}</button>)}</div>
    <label>Note to customer<textarea value={note} onChange={e => setNote(e.target.value)} /></label>
    <div className="row bar">{NOTES.map(n => <button key={n} onClick={() => setNote(n)}>{n}</button>)}</div>
    <div className="row"><button className="main" disabled={busy || (status === q.status && note === (q.note || ""))} onClick={() => update(status, note)}>Save update</button>{next && <button disabled={busy} onClick={() => update(next, note)}>Move to {next}</button>}<button className="red" onClick={remove}>Delete</button></div>
    <p className="muted">The customer is emailed only when the status changes.</p>
  </div>;
}

function Chips({ title, items, set }: { title: string; items: string[]; set: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const add = (e: FormEvent) => { e.preventDefault(); const v = text.trim(); if (v && !items.includes(v)) set([...items, v]); setText(""); };
  return <div className="card"><h2>{title}</h2><div className="row bar">{items.map(x => <span className="chip" key={x}>{x}<button aria-label={"Remove " + x} onClick={() => set(items.filter(y => y !== x))}>✕</button></span>)}</div>
    <form className="row bar" onSubmit={add}><input type="search" placeholder="Type and press Enter" aria-label={"Add to " + title} value={text} onChange={e => setText(e.target.value)} /><button>Add</button></form></div>;
}

export default function Admin() {
  const [pw, setPw] = useState(""); const [data, setData] = useState<Content | null>(null);
  const [enq, setEnq] = useState<Enq[]>([]); const [statuses, setStatuses] = useState<string[]>([]);
  const [tab, setTab] = useState(TABS[0]); const [busy, setBusy] = useState(false); const [toast, setToast] = useState("");
  const [query, setQuery] = useState(""); const [filter, setFilter] = useState("All"); const [picked, setPicked] = useState("");
  const [edit, setEdit] = useState(""); const [sel, setSel] = useState<string[]>([]); const [drag, setDrag] = useState("");
  const [dirty, setDirty] = useState(false); const [ask, setAsk] = useState<Ask>(null);

  async function call(action: string, more = {}) { const r = await (await fetch(API, { method: "POST", body: JSON.stringify({ action, pw, ...more }) })).json(); if (!r.ok) throw Error(r.error); return r; }
  async function run(fn: () => Promise<string | void>) { setBusy(true); setToast(""); try { setToast((await fn()) || ""); } catch (e) { setToast((e as Error).message || "Could not connect."); } setBusy(false); }
  const load = () => run(async () => { const r = await call("adminGet"); if (!dirty) setData({ products: PRODUCTS, ...r.content }); setEnq(r.enquiries); setStatuses(r.statuses); });
  const publish = () => run(async () => {
    const clean = { ...data! }; TABLES.forEach(([k]) => { clean[k] = clean[k]?.filter(r => r[0]?.trim()); });
    await call("save", { content: clean }); setDirty(false); return "Published. The website updates in about a minute.";
  });
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 5000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => {
    const leave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "s" && data) { e.preventDefault(); if (dirty && !busy) publish(); } };
    addEventListener("beforeunload", leave); addEventListener("keydown", key);
    return () => { removeEventListener("beforeunload", leave); removeEventListener("keydown", key); };
  });
  // check for new enquiries every minute
  const signedIn = !!data;
  useEffect(() => {
    if (!signedIn) return;
    const t = setInterval(async () => {
      try { const r = await call("adminGet"); setEnq(old => { const n = (r.enquiries as Enq[]).filter(q => !old.some(o => o.ref === q.ref)).length; if (n) setToast(`${n} new enquiry received.`); return r.enquiries; }); } catch {}
    }, 60000);
    return () => clearInterval(t);
  }, [signedIn]);
  const feedback: ReactNode = <>{busy && <div className="progress" role="progressbar" aria-label="Working" />}{toast && <div className="toast" role="status">{toast}</div>}</>;

  if (!data) return <div className="login">{feedback}<form className="card" onSubmit={e => { e.preventDefault(); load(); }}><h1>Ramya’s Admin</h1><p className="muted">Manage your enquiries and website.</p><br /><label>Password<input type="password" required autoFocus value={pw} onChange={e => setPw(e.target.value)} /></label><button className="main" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button></form></div>;

  const products = data.products ?? [];
  const change = (patch: Content) => { setData(d => ({ ...d, ...patch })); setDirty(true); };
  const setProducts = (products: Product[]) => change({ products });
  const setProduct = (id: string, patch: Partial<Product>) => setProducts(products.map(p => p.id === id ? { ...p, ...patch } : p));
  const create = (from?: Product) => { const id = "p" + Date.now().toString(36); setProducts([{ cat: "Other", text: "", ...from, id, name: from ? from.name + " copy" : "New product", hidden: true }, ...products]); setEdit(id); };
  const move = (from: string, to: string) => { const a = [...products]; const i = a.findIndex(p => p.id === from), j = a.findIndex(p => p.id === to); if (i < 0 || j < 0) return; a.splice(j, 0, a.splice(i, 1)[0]); setProducts(a); };
  const match = (s: string) => s.toLowerCase().includes(query.toLowerCase());
  const shown = enq.filter(q => (filter === "All" || q.status === filter) && match(Object.values(q).join(" ")));
  const current = shown.find(q => q.ref === picked) ?? shown[0];
  const editing = products.find(p => p.id === edit);
  const waiting = enq.filter(q => q.status === "Received").length;
  const noPhoto = products.filter(p => !p.photos?.length).length;
  const go = (t: string, f = "All") => { setTab(t); setFilter(f); setQuery(""); setSel([]); scrollTo(0, 0); };
  const csv = () => { const keys = ["ref","date","name","company","email","country","status","note","msg"] as const; const cell = (v = "") => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`; save("enquiries.csv", "\ufeff" + [keys.map(k => cell(k)), ...shown.map(q => keys.map(k => cell(String(q[k] ?? ""))))].map(r => r.join(",")).join("\n")); };
  const upload = (p: Product, file?: File) => { if (!file?.type.startsWith("image/")) return; if ((p.photos?.length ?? 0) >= 4) { setToast("Remove a photo first."); return; }
    run(async () => { const bm = await createImageBitmap(file), k = Math.min(1, 1200 / Math.max(bm.width, bm.height)), c = document.createElement("canvas"); c.width = bm.width * k; c.height = bm.height * k; c.getContext("2d")!.drawImage(bm, 0, 0, c.width, c.height); const r = await call("upload", { image: c.toDataURL("image/jpeg", 0.82) }); setProduct(p.id, { photos: [...(p.photos ?? []), r.url] }); return "Photo added. Publish to show it."; }); };
  const bulk = (hidden: boolean) => { setProducts(products.map(p => sel.includes(p.id) ? { ...p, hidden } : p)); setSel([]); };
  const search = <input type="search" placeholder={"Search " + tab.toLowerCase()} aria-label="Search" value={query} onChange={e => setQuery(e.target.value)} />;

  return <div className="shell">{feedback}
    <nav className="side"><b>Ramya’s Admin</b>{TABS.map(t => <button key={t} aria-current={t === tab ? "page" : undefined} onClick={() => go(t)}>{t}{t === "Enquiries" && waiting > 0 && <span className="badge">{waiting}</span>}</button>)}<button className="out" onClick={() => location.reload()}>Sign out</button></nav>
    <div>
      <header className="top"><h1>{tab}</h1>{dirty && <span className="badge">Unsaved changes</span>}<button disabled={busy} onClick={load}>Refresh</button><a className="btn" href="/" target="_blank">View site</a><button className="main" disabled={!dirty || busy} onClick={publish}>Publish</button></header>
      <main className="page" key={tab}>
        {tab === "Dashboard" && <>
          <div className="kpis">{([[waiting,"Waiting for review","Enquiries","Received"],[enq.length,"Recent enquiries","Enquiries","All"],[products.filter(p => !p.hidden).length,"Live products","Products","All"],[noPhoto,"Products without photos","Products","All"]] as const).map(([n, label, t, f]) => <button key={label} onClick={() => go(t, f)}><b>{n}</b>{label}</button>)}</div>
          <div className="card"><h2>Pipeline</h2><div className="row">{statuses.map(s => <button key={s} onClick={() => go("Enquiries", s)}>{s} <span className="badge">{enq.filter(q => q.status === s).length}</span></button>)}</div></div>
          <div className="kpis">{([["Most requested products", products.map(p => [p.name, enq.filter(q => q.msg.includes(p.name)).length] as const)], ["Top countries", [...new Set(enq.map(q => q.country.trim()).filter(Boolean))].map(c => [c, enq.filter(q => q.country.trim() === c).length] as const)]] as const).map(([title, rows]) => <div className="card" key={title}><h2>{title}</h2>{[...rows].filter(r => r[1]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => <div key={n}>{n} <b className="badge">{v}</b><div className="meter" style={{ width: `${(v / enq.length) * 100}%` }} /></div>)}{!rows.some(r => r[1]) && <p className="muted">No data yet.</p>}</div>)}</div>
          <div className="card"><h2>Latest enquiries</h2><div className="items">{enq.slice(0, 5).map(q => <button className="item" key={q.ref} onClick={() => { go("Enquiries"); setPicked(q.ref); }}>{q.name} <span className="chip">{q.status}</span><small>{q.ref} · {q.date} · {q.country}</small></button>)}{!enq.length && <p className="muted">No enquiries yet.</p>}</div></div>
        </>}
        {tab === "Enquiries" && <>
          <div className="row bar">{search}<button onClick={csv}>Export CSV</button></div>
          <div className="row bar">{["All", ...statuses].map(s => <button key={s} aria-pressed={s === filter} onClick={() => setFilter(s)}>{s} ({s === "All" ? enq.length : enq.filter(q => q.status === s).length})</button>)}</div>
          {current ? <div className="inbox"><div className="items">{shown.map(q => <button className="item" key={q.ref} aria-current={q.ref === current.ref} onClick={() => setPicked(q.ref)}>{q.name} <span className="chip">{q.status}</span><small>{q.ref} · {q.date}{q.status === "Received" && age(q.date) > 1 ? ` · waiting ${age(q.date)} days` : ""}</small></button>)}</div>
            <div><Detail key={current.ref + current.status} q={current} statuses={statuses} busy={busy}
              update={(status, note) => run(async () => { const r = await call("setStatus", { ref: current.ref, status, note }); setEnq(a => a.map(x => x.ref === current.ref ? { ...x, status, note } : x)); setPicked(current.ref); if (filter !== "All") setFilter(status); return r.emailed ? "Saved and customer emailed." : "Saved. No email sent."; })}
              remove={() => setAsk({ text: `Delete enquiry ${current.ref}? It moves to the Deleted tab of your sheet.`, yes: () => run(async () => { await call("trash", { ref: current.ref }); setEnq(a => a.filter(x => x.ref !== current.ref)); return "Enquiry deleted."; }) })} />
              {enq.some(q => q.ref !== current.ref && q.email === current.email) && <div className="card"><h2>Earlier from this customer</h2><div className="items">{enq.filter(q => q.ref !== current.ref && q.email === current.email).map(q => <button className="item" key={q.ref} onClick={() => { setFilter("All"); setQuery(""); setPicked(q.ref); }}>{q.ref} <span className="chip">{q.status}</span><small>{q.date}</small></button>)}</div></div>}
            </div></div> : <p className="card">No matching enquiries.</p>}
        </>}
        {tab === "Products" && <>
          <div className="row bar">{search}<button className="main" onClick={() => create()}>Add product</button></div>
          {sel.length > 0 && <div className="row card"><b>{sel.length} selected</b><button onClick={() => bulk(false)}>Show</button><button onClick={() => bulk(true)}>Hide</button><button className="red" onClick={() => setAsk({ text: `Delete ${sel.length} products?`, yes: () => { setProducts(products.filter(p => !sel.includes(p.id))); setSel([]); } })}>Delete</button><button onClick={() => setSel([])}>Clear</button></div>}
          <p className="muted bar">Drag to reorder, or use the Up button on a phone.</p>
          <div className="table">{products.map((p, i) => match(p.name + p.cat) && <div className="card prod" key={p.id} draggable onDragStart={e => { e.dataTransfer.setData("text", p.id); setDrag(p.id); }} onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); move(drag, p.id); setDrag(""); }}>
            <input type="checkbox" aria-label={"Select " + p.name} checked={sel.includes(p.id)} onChange={e => setSel(e.target.checked ? [...sel, p.id] : sel.filter(x => x !== p.id))} />
            {p.photos?.[0] ? <img src={p.photos[0]} alt="" /> : <div className="noimg" />}
            <div><h3>{p.name}</h3><span className="muted">{p.cat} · {p.photos?.length ?? 0} photos</span></div>
            <div className="row"><button aria-pressed={!p.hidden} onClick={() => setProduct(p.id, { hidden: !p.hidden })}>{p.hidden ? "Hidden" : "Live"}</button><button onClick={() => setEdit(p.id)}>Edit</button><button onClick={() => create(p)}>Copy</button><button disabled={!i} onClick={() => move(p.id, products[i - 1].id)}>Up</button></div>
          </div>)}</div>
        </>}
        {tab === "Content" && <>
          <div className="card"><h2>Home page</h2>{([["banner","Announcement bar"],["heroTitle","Headline (empty keeps the standard one)"],["heroText","Intro text"]] as const).map(([k, l]) => <label key={k}>{l}<input value={data[k] ?? ""} onChange={e => change({ [k]: e.target.value })} /></label>)}</div>
          <Chips title="Custom order materials" items={data.materials ?? []} set={materials => change({ materials })} />
          <Chips title="Countries you supply" items={data.countries ?? []} set={countries => change({ countries })} />
          {TABLES.map(([k, title, cols]) => { const rows = data[k] ?? []; return <div className="card" key={k}><h2>{title}</h2>
            {rows.map((r, i) => <div className="fields" key={i}>{cols.map((c, n) => <input key={c} placeholder={c} aria-label={c} value={r[n] ?? ""} onChange={e => change({ [k]: rows.map((x, j) => j === i ? cols.map((_, m) => m === n ? e.target.value : x[m] ?? "") : x) })} />)}<button className="red" onClick={() => change({ [k]: rows.filter((_, j) => j !== i) })}>Remove</button></div>)}
            <button onClick={() => change({ [k]: [...rows, cols.map(() => "")] })}>Add row</button></div>; })}
        </>}
        {tab === "Settings" && <>
          <div className="card"><h2>Pages on your website</h2>{PAGES.map(([k, n]) => <label className="row" key={k}><input type="checkbox" checked={!data.hiddenPages?.includes(k)} onChange={e => change({ hiddenPages: e.target.checked ? data.hiddenPages?.filter(x => x !== k) : [...(data.hiddenPages ?? []), k] })} />{n}</label>)}</div>
          <div className="card"><h2>Backup</h2><button onClick={() => save("ramya-backup.json", JSON.stringify(data))}>Download backup</button><br /><br /><label>Restore from a backup file<input type="file" accept=".json" onChange={async e => { try { const c = JSON.parse(await e.target.files![0].text()); if (!Array.isArray(c.products)) throw Error(); setData(c); setDirty(true); setToast("Restored. Publish to apply."); } catch { setToast("That is not a website backup."); } }} /></label></div>
        </>}
      </main>
    </div>
    {editing && <dialog className="drawer" ref={modal} onClose={() => setEdit("")}>
      <div className="row bar"><h2 style={{ marginRight: "auto" }}>Edit product</h2><button className="main" onClick={() => setEdit("")}>Done</button></div>
      {([["name","Name"],["cat","Category"]] as const).map(([k, l]) => <label key={k}>{l}<input value={editing[k]} onChange={e => setProduct(editing.id, { [k]: e.target.value })} /></label>)}
      <label>Description<textarea value={editing.text} onChange={e => setProduct(editing.id, { text: e.target.value })} /></label>
      <div className="row bar photos">{editing.photos?.map((u, i) => <div key={u}><img src={u} alt="" />{i ? <button onClick={() => setProduct(editing.id, { photos: [u, ...editing.photos!.filter(x => x !== u)] })}>Make main</button> : <span className="chip">Main</span>} <button aria-label="Remove photo" onClick={() => setProduct(editing.id, { photos: editing.photos!.filter(x => x !== u) })}>✕</button></div>)}</div>
      <label className="drop" onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); upload(editing, e.dataTransfer.files[0]); }}>{busy ? "Uploading..." : "Drop a photo here, or tap to choose (up to 4)"}<input type="file" accept="image/*" disabled={busy} onChange={e => { upload(editing, e.target.files?.[0]); e.target.value = ""; }} /></label>
      {toast && <p role="status">{toast}</p>}
    </dialog>}
    {ask && <dialog className="ask" ref={modal} onClose={() => setAsk(null)}><p className="bar">{ask.text}</p><div className="row"><button className="main" onClick={() => { ask.yes(); setAsk(null); }}>Confirm</button><button onClick={() => setAsk(null)}>Cancel</button></div></dialog>}
  </div>;
}
