import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import Tabs from "@/components/Tabs";
import { PAGES } from "@/lib/pages";
const NEXT: Record<string, [string, string]> = { about: ["/products", "See our products"], infrastructure: ["/quality", "See how we check quality"], quality: ["/products", "Choose products"] };
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map(slug => ({ slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) { return { title: PAGES[(await params).slug]?.[0] }; }
export default async function Page({ params }: Props) {
  const { slug } = await params; const page = PAGES[slug]; if (!page) notFound();
  const c = await getContent();
  if (c.hiddenPages?.includes(slug)) notFound();
  const custom = slug === "about" ? c.about : slug === "quality" ? c.quality : undefined;
  return <><div className="band"><h1>{page[0]}</h1></div><section>{slug === "quality" ? <Tabs items={custom?.length ? custom : page[1]} /> : <div className="bento">{(custom?.length ? custom : page[1]).map(([t, d]) => <article className="tile" key={t}><h3>{t}</h3><p>{d}</p>{slug === "about" && t === "Made to order" && <p><a href="/custom">Bring your own design</a></p>}{slug === "infrastructure" && <p><a target="_blank" rel="noopener" href={"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d)}>Open in Google Maps</a></p>}</article>)}</div>}{NEXT[slug] && <div className="row"><a className="btn solid" href={NEXT[slug][0]}>{NEXT[slug][1]}</a><a className="btn" href="/contact">Talk to us</a></div>}{slug === "about" && c.company?.some(x => x[1]) && <><h2>Company details</h2><div className="bento">{c.company.filter(x => x[1]).map(([t, d]) => <article className="tile" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div></>}</section></>;
}
