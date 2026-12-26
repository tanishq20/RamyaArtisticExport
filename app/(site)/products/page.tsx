import Products from "@/components/Products";
import { getContent } from "@/lib/content";
export const metadata = { title: "Products" };
export default async function Page() {
  const { products } = await getContent();
  return <><div className="band"><h1>Products</h1><p>Shortlist what you like and request one quote.</p></div><section><Products products={products} /><div className="row"><a className="btn solid" href="/contact">Review shortlist</a><a className="btn" href="/contact">Talk to us</a></div></section></>;
}
