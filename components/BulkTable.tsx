"use client";
import type { Product } from "@/lib/content";
import { COLUMNS, missing } from "@/lib/products";
export default function BulkTable({ products, shown, set }: { products: Product[]; shown: Product[]; set: (next: Product[]) => void }) {
  const edit = (id: string, patch: Partial<Product>) => set(products.map(p => p.id === id ? { ...p, ...patch } : p));
  const ready = products.filter(p => p.hidden && !missing(p).length);
  return (
    <>
      <div className="row bar"><button disabled={!ready.length} onClick={() => set(products.map(p => missing(p).length ? p : { ...p, hidden: false }))}>Show all finished drafts ({ready.length})</button></div>
      <div className="sheet-wrap"><table className="grid-table">
        <thead><tr><th>Photo</th>{COLUMNS.map(([k, l]) => <th key={k}>{l}</th>)}<th>Live</th><th>Missing</th></tr></thead>
        <tbody>{shown.map(p => <tr key={p.id}>
          <td>{p.photos?.[0] ? <img src={p.photos[0]} alt="" /> : "None"}</td>
          {COLUMNS.map(([k, l]) => <td key={k}><input aria-label={`${l} of ${p.name}`} value={p[k] ?? ""} onChange={e => edit(p.id, { [k]: e.target.value })} /></td>)}
          <td><input type="checkbox" aria-label={"Show " + p.name} checked={!p.hidden} onChange={e => edit(p.id, { hidden: !e.target.checked })} /></td>
          <td>{missing(p).join(", ") || "✓ Complete"}</td>
        </tr>)}</tbody>
      </table></div>
    </>
  );
}
