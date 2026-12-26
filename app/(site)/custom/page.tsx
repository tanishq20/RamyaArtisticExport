import Band from "@/components/Band";
import { Custom } from "@/components/Forms";
import { guard } from "@/lib/guard";
export const metadata = { title: "Custom orders" };
export default async function Page() {
  const { materials } = await guard("custom");
  return <Band title="Custom orders" text="Tell us what you have in mind. Your choices go straight into your enquiry."><Custom materials={materials?.length ? materials : ["Brass","Wood","Marble","Textile","Jute","Not sure yet"]} /></Band>;
}
