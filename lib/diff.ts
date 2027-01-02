import type { Content, Product } from "./content";
export type Change = { area: string; text: string };
const short = (v?: string) => !v ? "empty" : `“${v.length > 60 ? v.slice(0, 60) + "…" : v}”`;
const FIELDS = [["name", "Name"], ["cat", "Category"], ["text", "Description"], ["material", "Material"], ["size", "Size"], ["moq", "Minimum order"], ["lead", "Lead time"]] as const;
const PAGE: Record<string, string> = { about: "About us", products: "Products", custom: "Custom orders", infrastructure: "Infrastructure", quality: "Quality", fairs: "Fairs", markets: "Buyers" };

// Everything that differs between what is published (before) and the draft (after)
export function diff(before: Content, after: Content): Change[] {
  const out: Change[] = [];
  const add = (area: string, text: string) => out.push({ area, text });
  for (const [k, l] of [["banner", "Announcement bar"], ["heroTitle", "Headline"], ["heroText", "Intro text"]] as const)
    if ((before[k] ?? "") !== (after[k] ?? "")) add("Home page", `${l}: ${short(before[k])} → ${short(after[k])}`);

  const a: Product[] = before.products ?? [], b: Product[] = after.products ?? [];
  for (const p of b) {
    const old = a.find(x => x.id === p.id);
    if (!old) { add("Products", `Added ${p.name}${p.hidden ? " (hidden)" : ""}`); continue; }
    for (const [k, l] of FIELDS) if ((old[k] ?? "") !== (p[k] ?? "")) add("Products", `${p.name}, ${l}: ${short(old[k])} → ${short(p[k])}`);
    if (!old.hidden !== !p.hidden) add("Products", `${p.name} will be ${p.hidden ? "hidden" : "shown"}`);
    if ((old.photos ?? []).join() !== (p.photos ?? []).join()) add("Products", `${p.name}, photos: ${old.photos?.length ?? 0} → ${p.photos?.length ?? 0} (or main photo changed)`);
  }
  for (const p of a) if (!b.some(x => x.id === p.id)) add("Products", `Deleted ${p.name}`);
  const order = (list: Product[], other: Product[]) => list.filter(p => other.some(x => x.id === p.id)).map(p => p.id).join();
  if (order(a, b) !== order(b, a)) add("Products", "Product order changed");

  const lists = [["materials", "Materials"], ["countries", "Countries"], ["fairs", "Fairs"], ["about", "About tiles"], ["quality", "Quality steps"], ["company", "Company details"]] as const;
  for (const [k, area] of lists) {
    const rows = (c: Content) => (c[k] ?? []).map(r => Array.isArray(r) ? (r[0]?.trim() ? r.filter(Boolean).join(" | ") : "") : r).filter(Boolean);
    const x = rows(before), y = rows(after);
    y.filter(r => !x.includes(r)).forEach(r => add(area, `Added or edited: ${short(r)}`));
    x.filter(r => !y.includes(r)).forEach(r => add(area, `Removed or replaced: ${short(r)}`));
    if (x.join("\n") !== y.join("\n") && [...x].sort().join("\n") === [...y].sort().join("\n")) add(area, "Order changed");
  }
  for (const [k, name] of Object.entries(PAGE)) {
    const was = !!before.hiddenPages?.includes(k), is = !!after.hiddenPages?.includes(k);
    if (was !== is) add("Pages", `${name} page will be ${is ? "hidden" : "shown"}`);
  }
  return out;
}
