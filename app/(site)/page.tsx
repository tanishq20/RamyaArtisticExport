import Link from "next/link";
import Products from "@/components/Products";
import { getContent } from "@/lib/content";
export default async function Home() {
  const c = await getContent();
  return (
    <>
      <div className="hero">
        <div><h1>{c.heroTitle || "Indian handicrafts, made for your shelves"}</h1><p>{c.heroText || "Explore our range, shortlist what suits your market and ask for one quote."}</p><Link className="btn solid" href="/products">Explore products</Link></div>
        <img src="/logo.png" alt="Ramya Artistic Export Co logo" />
      </div>
      <section><h2>Popular categories</h2><Products products={c.products.slice(0, 3)} tools={false} /></section>
    </>
  );
}
