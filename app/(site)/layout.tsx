import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import Fonts from "@/components/Fonts";
import { COMPANY, PAGES, whatsapp } from "@/lib/company";
import { SITE } from "@/lib/site";
import Header from "@/components/Header";
import { getContent } from "@/lib/content";
export const metadata: Metadata = { metadataBase: new URL(SITE), alternates: { canonical: "./" }, openGraph: { siteName: "Ramya Artistic Export Co", type: "website" }, twitter: { card: "summary_large_image" }, title: { default: "Ramya Artistic Export Co", template: "%s | Ramya Artistic Export Co" }, description: "Indian handicrafts for importers, retailers and designers, from Noida." };
export const viewport: Viewport = { themeColor: "#064558", viewportFit: "cover" };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const { banner, hiddenPages: hidden = [] } = await getContent();
  return (
    <html lang="en">
      <Fonts />
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: COMPANY.name, url: SITE, logo: SITE + "/logo.png", email: COMPANY.email, telephone: COMPANY.tel, address: { "@type": "PostalAddress", streetAddress: "E-58, 1st Floor, Sector 8", addressLocality: "Noida", postalCode: "201301", addressCountry: "IN" } }) }} />
        <Header hidden={hidden} />
        <main>{banner && <p style={{ textAlign: "center", padding: 10 }}>{banner}</p>}{children}</main>
        <a className="wa" href={whatsapp("Hello, I have a question about your products.")} target="_blank" rel="noopener">WhatsApp us</a>
        <Analytics />
        <footer>
          <div className="cta"><h2>Have a requirement in mind?</h2><a className="btn" href="/contact">Request a quote</a></div>
          <div className="cols">
            <div><h3>{COMPANY.name}</h3><p>{COMPANY.tagline}</p></div>
            <div><h3>Explore</h3>{[...PAGES.filter(p => ["about","products","custom","quality"].includes(p.key)), { key: "track", href: "/track", label: "Track enquiry" }].filter(p => !hidden.includes(p.key)).map(p => <a key={p.key} href={p.href}>{p.label}</a>)}</div>
            <div><h3>Policies</h3><a href="/privacy">Privacy policy</a><a href="/terms">Terms of use</a><a href="/shipping">Shipping and returns</a></div>
            <div><h3>Reach us</h3><a href={"tel:" + COMPANY.tel}>{COMPANY.phone}</a><a href={"mailto:" + COMPANY.email}>{COMPANY.email}</a><a href={whatsapp()}>WhatsApp</a><p>{COMPANY.address}</p></div>
          </div>
          <div className="legal">© {new Date().getFullYear()} Ramya Artistic Export Co. All rights reserved.</div>
        </footer>
      </body>
    </html>
  );
}
