import Link from "next/link";
import { CatalogPreview } from "@/components/previews/catalog-preview";
import type { RegistryItem } from "@/lib/registry-schema";
export function AssetCollection({ title, description, items }: { title: string; description: string; items: RegistryItem[] }) {
  return <main id="main-content" tabIndex={-1} className="asset-page section-container">
    <Link href="/" className="asset-back">Back to Reign</Link>
    <span className="eyebrow">THE REIGN COLLECTION</span><h1>{title}</h1><p className="asset-intro">{description}</p>
    <div className="asset-grid">{items.map(item => <article className="asset-card" key={item.id}><CatalogPreview item={item} /><div className="asset-card-copy"><h2><Link href={item.documentation.route}>{item.name}</Link></h2><p>{item.description}</p></div></article>)}</div>
  </main>;
}
