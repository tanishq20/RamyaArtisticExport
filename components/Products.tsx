"use client";
import { useEffect, useState } from "react";
import type { Product } from "@/lib/content";
import { useShortlist } from "./useShortlist";
export default function Products({ products, tools = true }: { products: Product[]; tools?: boolean }) {
  const [q, setQ] = useState(""); const [cat, setCat] = useState("All"); const { list, toggle } = useShortlist();
  const [rows, setRows] = useState(false); const [open, setOpen] = useState<Product | null>(null); const [shot, setShot] = useState(0);
  const src = (p: Product, i = 0) => p.photos?.[i] ?? `/images/${p.id}.jpg`;
  const add = (p: Product) => <button aria-pressed={list.includes(p.id)} onClick={() => toggle(p.id)}>{list.includes(p.id) ? "Shortlisted" : "Add to shortlist"}</button>;
  const [shared, setShared] = useState("");
  useEffect(() => { const p = tools && products.find(x => x.id === new URLSearchParams(location.search).get("p")); if (p) setOpen(p); }, [products, tools]);
  async function share(p: Product) {
    const url = `${location.origin}/products/${p.id}`;
    try { if (navigator.share) await navigator.share({ title: p.name, url }); else { await navigator.clipboard.writeText(url); setShared("Link copied."); } } catch {}
  }
  const step = (d: number) => { setShot(0); setOpen(products[(products.findIndex(p => p.id === open!.id) + d + products.length) % products.length]); };
  const found = products.filter(p => (cat === "All" || p.cat === cat) && (p.name + p.text).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      {tools && <>
        <div className="tools">
          <input type="search" placeholder="Search products" aria-label="Search products" value={q} onChange={e => setQ(e.target.value)} />
          <button onClick={() => setRows(!rows)}>{rows ? "Grid view" : "List view"}</button>
        </div>
        <div className="row">{["All", ...new Set(products.map(p => p.cat))].map(c => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c} ({products.filter(p => c === "All" || p.cat === c).length})</button>)}</div>
      </>}
      {tools && <p className="count" role="status">{`${found.length} of ${products.length} products shown`}</p>}
      <div className={rows ? "grid list" : "grid"} id="items" data-list={rows}>
        {found.map(p => (
          <article className="card" key={p.id}>
            <button className="ph" aria-label={"View " + p.name} onClick={() => { setShot(0); setOpen(p); }}><img src={src(p)} alt={p.name} /></button>
            <h3><a href={`/products/${p.id}`}>{p.name}</a><span className="tag">{p.cat}</span></h3><p>{p.text}</p>
            {add(p)}
          </article>
        ))}
      </div>
      {open && <dialog ref={d => { if (d && !d.open) d.showModal(); }} onClose={() => { setOpen(null); setShared(""); }}>
        <button onClick={() => setOpen(null)}>Close</button>
        <div className="ph"><img src={src(open, shot)} alt={open.name} /></div>
        {(open.photos?.length ?? 0) > 1 && <div className="thumbs">{open.photos!.map((u, i) => <button key={u} aria-label={`Photo ${i + 1}`} onClick={() => setShot(i)}><img src={u} alt="" /></button>)}</div>}
        <h2>{open.name}</h2><p>{open.text}</p>
        <div className="row"><button onClick={() => step(-1)}>Previous</button><button onClick={() => step(1)}>Next</button>{add(open)}<button onClick={() => share(open)}>Share</button><a className="btn" href={`/products/${open.id}`}>Full details</a></div>
        <p role="status">{shared}</p>
      </dialog>}
    </>
  );
}
