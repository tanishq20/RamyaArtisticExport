import "./admin.css";
import Fonts from "@/components/Fonts";
export const metadata = { title: "Ramya’s Admin", robots: { index: false, follow: false } };
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en" data-theme="light"><Fonts /><body>{children}</body></html>; }
