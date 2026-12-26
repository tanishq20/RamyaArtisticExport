"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useShortlist } from "./useShortlist";
const NAV = [["/","Home"],["/about","About us"],["/products","Products"],["/custom","Custom orders"],["/infrastructure","Infrastructure"],["/quality","Quality"],["/fairs","Fairs"],["/buyers","Buyers"],["/contact","Contact"]];
export default function Header({ hidden }: { hidden: string[] }) {
  const router = useRouter();
  // old #links (for example in emails already sent) still work
  useEffect(() => { const h = location.hash.slice(1); if (h) router.replace(h === "home" ? "/" : h === "markets" ? "/buyers" : h === "quote" ? "/shortlist" : "/" + h); }, [router]);
  const path = usePathname(); const [open, setOpen] = useState(false); const { list } = useShortlist();
  return (
    <header>
      <Link className="brand" href="/">Ramya</Link>
      <nav id="nav" className={open ? "open" : ""}>
        {NAV.filter(([h]) => !hidden.includes(h === "/buyers" ? "markets" : h.slice(1))).map(([href, label]) => <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{label}</Link>)}
      </nav>
      <Link className="btn" href="/shortlist">Shortlist ({list.length})</Link>
      <button id="menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
    </header>
  );
}
