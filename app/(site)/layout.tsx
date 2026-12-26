import "./globals.css";
import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { title: { default: "Ramya Artistic Export Co", template: "%s | Ramya Artistic Export Co" }, description: "Indian handicrafts for importers, retailers and designers, from Noida." };
export const viewport: Viewport = { themeColor: "#064558", viewportFit: "cover" };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { banner, hiddenPages: hidden = [] } = await getContent();
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Marcellus&family=Figtree:wght@400;500;700&display=swap" /></head>
      <body>
        <Header hidden={hidden} />
        <main>{banner && <p style={{ textAlign: "center", padding: 10 }}>{banner}</p>}{children}</main>
        <a className="wa" href={"https://wa.me/919891418062?text=" + encodeURIComponent("Hello, I have a question about your products.")} target="_blank" rel="noopener">WhatsApp us</a>
        <footer>
          <div className="cta"><h2>Have a requirement in mind?</h2><a className="btn" href="/contact">Request a quote</a></div>
          <div className="cols">
            <div><h3>Ramya Artistic Export Co</h3><p>The aura of India, delivered globally</p></div>
            <div><h3>Explore</h3>{[["about","About us"],["products","Products"],["custom","Custom orders"],["quality","Quality"],["track","Track enquiry"]].filter(([k]) => !hidden.includes(k)).map(([k, n]) => <a key={k} href={"/" + k}>{n}</a>)}</div>
            <div><h3>Policies</h3><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/shipping">Shipping and returns</a></div>
            <div><h3>Reach us</h3><a href="tel:+919891418062">+91 98914 18062</a><a href="mailto:rajeev@ramyaartisticexport.com">rajeev@ramyaartisticexport.com</a><a href="https://wa.me/919891418062">WhatsApp</a><p>E-58, 1st Floor, Sector 8, Noida 201301</p></div>
          </div>
          <div className="legal">© {new Date().getFullYear()} Ramya Artistic Export Co. All rights reserved.</div>
        </footer>
      </body>
    </html>
  );
}
