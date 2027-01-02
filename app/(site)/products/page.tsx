import Products from "@/components/Products";
import Band from "@/components/Band";
import { guard } from "@/lib/guard";
export const metadata = { title: "Products" };
export default async function Page() {
  const { products } = await guard("products");
  return <Band title="Products" text="Search, compare categories, open any item and build one quote request."><Products products={products} /><div className="row"><a className="btn solid" href="/catalogue">Download catalogue</a><a className="btn" href="/shortlist">Review shortlist</a><a className="btn" href="/contact">Talk to us</a></div></Band>;
}
