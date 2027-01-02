import { notFound } from "next/navigation";
import Band from "@/components/Band";
import AddButton from "@/components/AddButton";
import { SPECS } from "@/lib/content";
import { guard } from "@/lib/guard";
type Props = { params: Promise<{ id: string }> };
async function find(id: string) { return (await guard("products")).products.find(p => p.id === id); }
export async function generateMetadata({ params }: Props) { const p = await find((await params).id); return { title: p?.name, description: p?.text }; }
export default async function Page({ params }: Props) {
  const p = await find((await params).id); if (!p) notFound();
  const photos = p.photos?.length ? p.photos : [`/images/${p.id}.jpg`];
  const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.text, category: p.cat }).replace(/</g, "\\u003c");
  return (
    <Band title={p.name} text={p.cat}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <div className="detail">
        <div><img src={photos[0]} alt={p.name} /><div className="shots">{photos.slice(1).map(u => <a key={u} href={u} target="_blank" rel="noopener"><img src={u} alt={p.name} /></a>)}</div></div>
        <div><p>{p.text}</p><table className="spec"><tbody>{SPECS.map(([k, l]) => <tr key={k}><th>{l}</th><td>{p[k] || "On request"}</td></tr>)}</tbody></table>
          <div className="row"><AddButton id={p.id} /><a className="btn solid" href="/shortlist">Request a quote</a><a className="btn" href="/products">All products</a></div></div>
      </div>
    </Band>
  );
}
