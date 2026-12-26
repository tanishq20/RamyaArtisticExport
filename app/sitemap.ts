import { SITE } from "@/lib/site";
export default function sitemap() { return ["", "about", "products", "custom", "infrastructure", "quality", "fairs", "buyers", "contact"].map(p => ({ url: `${SITE}/${p}` })); }
