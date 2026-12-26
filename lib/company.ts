// Single source for company details, pages and statuses used by the website and admin
export const COMPANY = { name: "Ramya Artistic Export Co", owner: "Rajeev Ranjan", phone: "+91 98914 18062", tel: "+919891418062", email: "rajeev@ramyaartisticexport.com", address: "E-58, 1st Floor, Sector 8, Noida 201301", tagline: "The aura of India, delivered globally" };
export const whatsapp = (text?: string) => "https://wa.me/" + COMPANY.tel.slice(1) + (text ? "?text=" + encodeURIComponent(text) : "");
export const PAGES = [["", "", "Home"], ["about", "about", "About us"], ["products", "products", "Products"], ["custom", "custom", "Custom orders"], ["infrastructure", "infrastructure", "Infrastructure"], ["quality", "quality", "Quality"], ["fairs", "fairs", "Fairs"], ["markets", "buyers", "Buyers"], ["contact", "contact", "Contact"]].map(([key, slug, label]) => ({ key, href: "/" + slug, label }));
export const STEPS = ["Received", "Under review", "Quote sent", "Confirmed", "In production", "Shipped"];
export const MATERIALS = ["Brass", "Wood", "Marble", "Textile", "Jute", "Not sure yet"];
