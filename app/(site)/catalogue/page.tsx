import Band from "@/components/Band";
import PrintButton from "@/components/PrintButton";
import { COMPANY } from "@/lib/company";
import { SPECS } from "@/lib/content";
import { guard } from "@/lib/guard";
export const metadata = { title: "Catalogue" };
export default async function Page() {
  const { products } = await guard("products");
  return (
    <Band title="Product catalogue" text={`${COMPANY.name} · ${COMPANY.email} · ${COMPANY.phone}`}>
      <div className="row"><PrintButton /></div>
      <div className="sheet">{products.map(p => <article key={p.id}><img src={p.photos?.[0] ?? `/images/${p.id}.jpg`} alt={p.name} /><h3>{p.name}</h3><p>{p.text}</p><table className="spec"><tbody>{SPECS.map(([k, l]) => <tr key={k}><th>{l}</th><td>{p[k] || "On request"}</td></tr>)}</tbody></table></article>)}</div>
    </Band>
  );
}
