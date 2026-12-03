import type { Metadata } from "next";
import "./globals.css";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteNav } from "@/components/site/site-nav";

export const metadata: Metadata = {
  applicationName: "Reigns",
  title: {
    default: "Reigns — Animated React Components",
    template: "%s — Reigns",
  },
  description: "Considered React components for the moments that make an interface feel unmistakably alive.",
  openGraph: {
    title: "Reigns — Animated React Components",
    description: "Thoughtful React components with motion built into the moment.",
    siteName: "Reigns",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Reigns — Animated React Components",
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
        <SiteNav />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
