import type { Metadata } from "next";
import { AssetCollection } from "@/components/site/asset-collection";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";
export const metadata: Metadata = { title: "3D components", description: "Explore depth, perspective and tactile interactions. Move your pointer over a preview to bring it to life.", alternates: { canonical: getCanonicalUrl("/3d-components") ?? undefined } };
export default function Page() { return <AssetCollection title="3D components" description="Explore depth, perspective and tactile interactions. Move your pointer over a preview to bring it to life." items={registryItems.filter(item => ["isometric-stack", "tilt-card", "interactive-book", "cloth-image", "sculpted-calendar"].includes(item.id))} />; }
