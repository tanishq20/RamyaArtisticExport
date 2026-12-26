import "./admin.css";
export const metadata = { title: "Ramya's Admin", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
