export const toCsv = (rows: string[][]) => "\ufeff" + rows.map(r => r.map(v => `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`).join(",")).join("\n");
export function parseCsv(text: string) {
  const rows: string[][] = []; let row: string[] = [], cell = "", quoted = false;
  const src = text.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n") + "\n";
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) { if (ch !== '"') cell += ch; else if (src[i + 1] === '"') { cell += '"'; i++; } else quoted = false; }
    else if (ch === '"') quoted = true;
    else if (ch === "," || ch === "\n") { row.push(cell.trim()); cell = ""; if (ch === "\n") { if (row.some(Boolean)) rows.push(row); row = []; } }
    else cell += ch;
  }
  return rows;
}
