export default function Tiles({ items, extra }: { items: string[][]; extra?: (title: string, text: string) => React.ReactNode }) {
  return <div className="bento">{items.map(([t, d]) => <article className="tile" key={t}><h3>{t}</h3><p>{d}</p>{extra?.(t, d)}</article>)}</div>;
}
