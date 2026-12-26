import Band from "@/components/Band";
import Enquiry from "@/components/Enquiry";
import { getContent } from "@/lib/content";
export const metadata = { title: "Your shortlist" };
export default async function Page() {
  const { products } = await getContent();
  return <Band title="Your shortlist" text="Remove anything you do not need, add quantities and send."><Enquiry shortlist names={Object.fromEntries(products.map(p => [p.id, p.name]))} /></Band>;
}
