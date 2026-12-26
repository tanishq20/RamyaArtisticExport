export default function Band({ title, text, children }: { title: string; text: string; children: React.ReactNode }) {
  return <><div className="band"><h1>{title}</h1><p>{text}</p></div><section>{children}</section></>;
}
