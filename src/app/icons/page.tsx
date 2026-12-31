import type { Metadata } from "next";
import Link from "next/link";
import { IconGallery } from "@/components/site/icon-gallery";
import { getCanonicalUrl } from "@/lib/site-url";
export const metadata: Metadata = { title: "Icons", description: "Explore and copy Lucide icons for React.", alternates: { canonical: getCanonicalUrl("/icons") ?? undefined } };
export default function IconsPage() { return <main id="main-content" tabIndex={-1} className="asset-page section-container"><Link href="/" className="asset-back">Back to Reign</Link><span className="eyebrow">THE REIGN COLLECTION</span><h1>Icons</h1><p className="asset-intro">A considered selection from Lucide. Search, choose, and copy an import for your next interface.</p><IconGallery /></main>; }
