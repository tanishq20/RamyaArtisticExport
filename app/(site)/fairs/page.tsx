import Band from "@/components/Band";
import { guard } from "@/lib/guard";
export const metadata = { title: "Fairs" };
export default async function Page() {
  const { fairs = [] } = await guard("fairs");
  return <Band title="Fairs and exhibitions" text="Meet us in person, or arrange a video call to see pieces.">{fairs.length ? <div className="grid">{fairs.map(([name, place, date, booth]) => <article className="card" key={name + date}><h3>{name}</h3><p>{date}<br />{place}<br />{booth && `Booth ${booth}`}</p></article>)}</div> : <p>Our next event will be announced here.</p>}<a className="btn solid" href="/contact">Request a meeting</a> <a className="btn" href="/contact">Talk to us</a></Band>;
}
