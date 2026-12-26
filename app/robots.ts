import { SITE } from "@/lib/site";
export default function robots() { return { rules: { userAgent: "*", disallow: "/admin" }, sitemap: SITE + "/sitemap.xml" }; }
