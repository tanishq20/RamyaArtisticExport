import Band from "@/components/Band";
import { Track } from "@/components/Forms";
export const metadata = { title: "Track enquiry" };
export default function Page() { return <Band title="Track your enquiry" text="Enter the reference from your confirmation and the email you used."><Track /></Band>; }
