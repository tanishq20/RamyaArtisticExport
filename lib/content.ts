import { API } from "./api";
export type Product = { id: string; name: string; cat: string; text: string; photos?: string[]; hidden?: boolean; material?: string; size?: string; moq?: string; lead?: string };
export const SPECS = [["material","Material"],["size","Size"],["moq","Minimum order"],["lead","Lead time"]] as const;
export type Content = { banner?: string; heroTitle?: string; heroText?: string; products?: Product[]; about?: string[][]; quality?: string[][]; fairs?: string[][]; countries?: string[]; company?: string[][]; materials?: string[]; hiddenPages?: string[] };
export const PRODUCTS: Product[] = [
  ["brass","Brass décor","Metal","Lamps, urlis, bowls and figurines."],["wood","Carved wood","Wood","Boxes, trays, panels and accent pieces."],
  ["marble","Marble craft","Stone","Coasters, platters and inlay pieces."],["textile","Home textiles","Textile","Cushion covers, throws and runners."],
  ["jute","Jute and natural fibre","Textile","Bags, baskets and table mats."],["festive","Festive and gifting","Gifting","Seasonal ornaments, candle holders and gift sets."],
].map(([id, name, cat, text]) => ({ id, name, cat, text }));
// Content published from the admin page; refreshed about once a minute
export async function getContent(): Promise<Content & { products: Product[] }> {
  let c: Content = {};
  try { const r = await (await fetch(`${API}?a=content`, { next: { revalidate: 60 } })).json(); if (r.ok) c = r.content; } catch {}
  return { ...c, products: (c.products ?? PRODUCTS).filter(p => !p.hidden) };
}
