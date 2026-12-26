import Enquiry from "@/components/Enquiry";
import { getContent } from "@/lib/content";
export const metadata = { title: "Contact" };
export default async function Page() {
  const { products } = await getContent();
  return <><div className="band"><h1>Contact</h1><p>Write to Rajeev Ranjan, owner, or call +91 98914 18062.</p></div><section><Enquiry names={Object.fromEntries(products.map(p => [p.id, p.name]))} /></section></>;
}
