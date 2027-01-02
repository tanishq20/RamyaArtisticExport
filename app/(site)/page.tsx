import Link from "next/link";
import Products from "@/components/Products";
import { getContent } from "@/lib/content";

const STEPS = [["Shortlist", "Pick the categories that suit your market."], ["Get one quote", "Tell us quantities, sizes and finishes."], ["Approve a sample", "Production starts after your approval."], ["Check and pack", "We inspect finish and count before packing."]];
const PATHS = [["products", "Retailer or importer", "Browse categories and build a shortlist."], ["custom", "Designer or brand", "Bring your own design, size or finish."], ["quality", "Sourcing manager", "See how an order is checked."]];

export default async function Home() {
  const c = await getContent();
  const on = (k: string) => !c.hiddenPages?.includes(k);
  const facts = [[String(c.products.length), "Product categories"], ["Custom", "Made-to-order work"], ["Noida", "Based in India"], ["1", "Enquiry for your whole list"]];
  return (
    <>
      <div className="lead">
        <div className="lead-copy">
          <span className="eyebrow">Handicraft exporter from India</span>
          <h1>{c.heroTitle || "Indian handicrafts, made for your shelves"}</h1>
          <p>{c.heroText || "Explore our range, shortlist what suits your market and ask for one quote."}</p>
          <div className="row">{on("products") && <Link className="btn solid" href="/products">Explore products</Link>}{on("custom") && <Link className="btn" href="/custom">Plan a custom order</Link>}</div>
        </div>
        <div className="collage">
          {c.products.slice(0, 4).map(p => <Link key={p.id} href={`/products?p=${p.id}`}><img src={p.photos?.[0] ?? `/images/${p.id}.jpg`} alt={p.name} /><span>{p.name}</span></Link>)}
        </div>
      </div>
      <dl className="facts">{facts.map(([n, l]) => <div key={l}><dt>{l}</dt><dd>{n}</dd></div>)}</dl>
      <section className="reveal"><h2>How an order works</h2><ol className="flow">{STEPS.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol></section>
      <section className="reveal"><h2>Where would you like to start?</h2><div className="paths">{PATHS.filter(([k]) => on(k)).map(([k, t, d]) => <Link key={k} href={"/" + k}><h3>{t}</h3><p>{d}</p><b>Start here →</b></Link>)}</div></section>
      <section className="reveal"><h2>Popular categories</h2><Products products={c.products.slice(0, 3)} tools={false} /></section>
    </>
  );
}
