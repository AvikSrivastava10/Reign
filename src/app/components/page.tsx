import type { Metadata } from "next";
import { Suspense } from "react";
import { ComponentBrowser } from "@/components/site/component-browser";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Components",
  description: "Browse the Reign collection of animated React components.",
  alternates: {
    canonical: getCanonicalUrl("/components") ?? undefined,
  },
};

export default function ComponentsPage() {
  return (
    <main className="page-shell" id="main-content" tabIndex={-1}>
      <section className="page-heading">
        <span className="eyebrow"><span className="eyebrow-dot" /> THE COLLECTION</span>
        <h1>Small details.<br /><span>Big feeling.</span></h1>
        <p>Thoughtful React components with motion built into the moment, not bolted on after.</p>
      </section>
      <Suspense fallback={<div aria-label="Loading components" className="browser-loading" />}>
        <ComponentBrowser items={registryItems} />
      </Suspense>
    </main>
  );
}
