import type { Metadata } from "next";
import { AssetCollection } from "@/components/site/asset-collection";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";
export const metadata: Metadata = { title: "Backgrounds", description: "Ambient color and considered motion. Give your interface a place to live.", alternates: { canonical: getCanonicalUrl("/backgrounds") ?? undefined } };
export default function Page() { return <AssetCollection title="Backgrounds" description="Ambient color and considered motion. Give your interface a place to live." items={registryItems.filter(item => item.category === "Backgrounds")} />; }
