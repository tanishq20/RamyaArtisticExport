import Band from "@/components/Band";
import { guard } from "@/lib/guard";
export const metadata = { title: "Buyers" };
const WHO = [["Importers and wholesalers","Combine several categories in one enquiry."],["Retailers","Ask about assortments and packing for your stores."],["Designers and brands","Share drawings or references for custom pieces."]];
export default async function Page() {
  const { countries = [] } = await guard("markets");
  return <Band title="Countries and buyers" text="We welcome importers, wholesalers, retailers, interior designers and gifting companies.">{countries.length > 0 && <><h2>Where we supply</h2><div className="row">{countries.map(c => <span className="btn" key={c}>{c}</span>)}</div></>}<div className="bento">{WHO.map(([t, d]) => <article className="tile" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div><div className="row"><a className="btn solid" href="/contact">Ask about your country</a><a className="btn" href="/contact">Talk to us</a></div></Band>;
}
