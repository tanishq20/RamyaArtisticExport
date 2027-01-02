import Link from "next/link";
import Band from "@/components/Band";
export default function NotFound() {
  return <Band title="Page not found" text="This page has moved or is no longer shown."><div className="row"><Link className="btn solid" href="/products">Explore products</Link><Link className="btn" href="/">Go home</Link></div></Band>;
}
