import "@fontsource-variable/host-grotesk";
import "@fontsource-variable/martian-mono";
import "@/styles/globals.css";
import "@/styles/engivault.css";
import "@/styles/vault.css";
import "@/styles/system.css";
import "@/styles/products.css";
import { Header } from "@/components/site/header";
import { Motion } from "@/components/site/motion";
import { GridLines } from "@/components/site/roll";
import { SiteAnalytics } from "@/components/site/analytics";
import { site } from "@/lib/site";
import type { Metadata, Viewport } from "next";

const title = "Luqman Ismat | Industrial engineer in Houston";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Luqman Ismat" },
  description: site.description,
  authors: [{ name: site.founder }],
  creator: site.founder,
  icons: { icon: "/icon.svg", apple: "/apple-icon.png" },
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: site.name,
    title,
    description: site.description,
    images: [{ url: "/social-card.png", width: 1200, height: 630, alt: "Luqman Ismat" }],
  },
  twitter: { card: "summary_large_image", title, description: site.description, images: ["/social-card.png"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0b0a",
  colorScheme: "dark",
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": site.url + "/#person",
      name: site.name,
      url: site.url,
      jobTitle: "Industrial engineer",
      image: site.url + "/images/about/luqman-uh-graduation.jpg",
      address: { "@type": "PostalAddress", addressLocality: "Houston", addressRegion: "TX", addressCountry: "US" },
      alumniOf: { "@type": "CollegeOrUniversity", name: "University of Houston", url: "https://www.uh.edu" },
      knowsAbout: ["Industrial engineering", "Process engineering", "Process safety", "Piping", "Project controls", "Software development"],
      sameAs: [site.linkedin, site.github, site.engivault],
    },
    {
      "@type": "ProfilePage",
      "@id": site.url + "/#profile",
      url: site.url,
      name: site.name,
      description: site.description,
      mainEntity: { "@id": site.url + "/#person" },
    },
    { "@type": "WebSite", "@id": site.url + "/#website", name: site.name, url: site.url, publisher: { "@id": site.url + "/#person" } },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js-motion')" }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content" data-no-curtain>
          Skip to content
        </a>
        <GridLines />
        <Header />
        {children}
        <Motion />
        <SiteAnalytics />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      </body>
    </html>
  );
}
