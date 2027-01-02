import type { Product } from "./content";
export const COLUMNS = [["name", "Name"], ["cat", "Category"], ["text", "Description"], ["material", "Material"], ["size", "Size"], ["moq", "Minimum order"], ["lead", "Lead time"]] as const;
export const missing = (p: Product) => [!p.photos?.length && "Photo", ...COLUMNS.map(([k, l]) => !p[k]?.trim() && l)].filter(Boolean) as string[];
export const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
// Rows matching an existing name are updated (empty cells are ignored); others become hidden drafts
export function importRows(products: Product[], rows: string[][]) {
  const head = (rows[0] ?? []).map(h => h.toLowerCase());
  const at = COLUMNS.map(([k, l]) => [k, head.indexOf(l.toLowerCase())] as const);
  if (head.indexOf("name") < 0) throw Error("The first row needs a Name column. Download the template.");
  const list = [...products]; let added = 0, updated = 0;
  for (const r of rows.slice(1)) {
    const patch = Object.fromEntries(at.filter(([, i]) => i >= 0 && r[i]).map(([k, i]) => [k, r[i].replace(/^'(?=[=+\-@])/, "")])) as Partial<Product>;
    if (!patch.name) continue;
    const i = list.findIndex(p => p.name.toLowerCase() === patch.name!.toLowerCase());
    if (i >= 0) { list[i] = { ...list[i], ...patch }; updated++; }
    else { list.unshift({ id: newId(), cat: "Other", text: "", photos: [], hidden: true, ...patch } as Product); added++; }
  }
  return { list, added, updated };
}
