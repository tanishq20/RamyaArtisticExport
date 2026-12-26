import Enquiry from "@/components/Enquiry";
import { getContent } from "@/lib/content";
export const metadata = { title: "Contact" };
export default async function Page() {
  const { products } = await getContent();
  return <><div className="band"><h1>Contact</h1><p>Write to Rajeev Ranjan, owner, or call +91 98914 18062.</p></div><section><div className="split"><Enquiry names={Object.fromEntries(products.map(p => [p.id, p.name]))} />
    <aside className="panel side"><h2>Talk to us directly</h2><p>Rajeev Ranjan, Owner</p><p><a href="tel:+919891418062">+91 98914 18062</a><br /><a href="mailto:rajeev@ramyaartisticexport.com">rajeev@ramyaartisticexport.com</a></p><p>E-58, 1st Floor, Sector 8, Noida 201301</p></aside></div>
    <h2>Common questions</h2><div className="bento">{[["Can you make my design?","Send us your drawing or reference and we will tell you what is possible."],["What is the minimum order?","It depends on the product and finish. Include your target quantity."],["How are price and delivery time decided?","They depend on specification, quantity and destination, and are confirmed in your quote."]].map(([t, d]) => <article className="tile" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div></section></>;
}
