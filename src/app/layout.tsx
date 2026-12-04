import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  applicationName: "Reign",
  metadataBase: getSiteUrl(),
  title: {
    default: "Reign — Animated React Components",
    template: "%s — Reign",
  },
  description: "Considered React components for the moments that make an interface feel unmistakably alive.",
  openGraph: {
    title: "Reign — Animated React Components",
    description: "Thoughtful React components with motion built into the moment.",
    siteName: "Reign",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Reign — Animated React Components",
    description: "Thoughtful React components with motion built into the moment.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">Skip to content</a>
        <SiteNav />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
