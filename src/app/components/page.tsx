import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Components",
  description: "Browse the Reign collection of animated React components.",
  alternates: {
    canonical: getCanonicalUrl("/components") ?? undefined,
  },
};

export default async function ComponentsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const first = registryItems.find(item => !category || item.category === category) ?? registryItems[0];
  redirect(first.documentation.route);
}
