import Link from "next/link";
import Products from "@/components/Products";
import { getContent } from "@/lib/content";
export default async function Home() {
  const c = await getContent();
  return (
    <>
      <div className="hero">
        <div><h1>{c.heroTitle || "Indian handicrafts, made for your shelves"}</h1><p>{c.heroText || "Explore our range, shortlist what suits your market and ask for one quote."}</p><Link className="btn solid" href="/products">Explore products</Link>{!c.hiddenPages?.includes("custom") && <Link className="btn" href="/custom">Plan a custom order</Link>}</div>
        <img src="/logo.png" alt="Ramya Artistic Export Co logo" />
      </div>
      <section><h2>Where would you like to start?</h2><div className="grid">{[["products","Retailer or importer","Browse categories and build a shortlist."],["custom","Designer or brand","Bring your own design, size or finish."],["quality","Sourcing manager","See how an order is checked."]].filter(([k]) => !c.hiddenPages?.includes(k)).map(([k, t, d]) => <article className="card" key={k}><h3>{t}</h3><p>{d}</p><Link className="btn" href={"/" + k}>Start here</Link></article>)}</div></section>
      <section><h2>Popular categories</h2><Products products={c.products.slice(0, 3)} tools={false} /></section>
    </>
  );
}
