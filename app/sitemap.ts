import { SITE } from "@/lib/site";
import { getContent } from "@/lib/content";
export default async function sitemap() {
  const { products } = await getContent();
  return ["", "about", "products", "catalogue", "custom", "infrastructure", "quality", "fairs", "buyers", "contact", ...products.map(p => "products/" + p.id)].map(p => ({ url: `${SITE}/${p}` }));
}
