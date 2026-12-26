import Band from "@/components/Band";
import Tiles from "@/components/Tiles";
import { COMPANY } from "@/lib/company";
import Enquiry from "@/components/Enquiry";
import { getContent } from "@/lib/content";
const FAQ = [["Can you make my design?","Send us your drawing or reference and we will tell you what is possible."],["What is the minimum order?","It depends on the product and finish. Include your target quantity."],["How are price and delivery time decided?","They depend on specification, quantity and destination, and are confirmed in your quote."]];
export const metadata = { title: "Contact" };
export default async function Page() {
  const { products } = await getContent();
  return (
    <Band title="Contact" text={`Write to ${COMPANY.owner}, owner, or call ${COMPANY.phone}.`}>
      <div className="split"><Enquiry names={Object.fromEntries(products.map(p => [p.id, p.name]))} />
        <aside className="panel side"><h2>Talk to us directly</h2><p>{COMPANY.owner}, Owner</p><p><a href={"tel:" + COMPANY.tel}>{COMPANY.phone}</a><br /><a href={"mailto:" + COMPANY.email}>{COMPANY.email}</a></p><p>{COMPANY.address}</p></aside></div>
      <h2>Common questions</h2><Tiles items={FAQ} />
    </Band>
  );
}
