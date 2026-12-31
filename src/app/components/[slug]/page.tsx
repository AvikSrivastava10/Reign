import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { ArrowUpRight, PackageCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ComponentToc } from "@/components/site/component-toc";
import { InteractivePlayground } from "@/components/playground/interactive-playground";
import { getRegistryItem, registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";

interface ComponentPageProps {
  params: Promise<{ slug: string }>;
}

const routeAliases: Record<string, string> = {
  "glow-card": "glow-border-card",
  "blur-text": "text-reveal",
  "floating-label-input": "animated-input",
  "searchable-select": "animated-select",
  "row-expansion-panel": "animated-accordion",
};

export function generateStaticParams() {
  return registryItems.map((item) => ({ slug: item.id }));
}

export async function generateMetadata({ params }: ComponentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getRegistryItem(routeAliases[slug] ?? slug);
  const canonicalUrl = getCanonicalUrl(`/components/${routeAliases[slug] ?? slug}`);

  return item
    ? {
        title: item.name,
        description: item.description,
        alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
      }
    : { title: "Component not found" };
}

export default async function ComponentDetailPage({ params }: ComponentPageProps) {
  const { slug } = await params;
  const canonicalSlug = routeAliases[slug] ?? slug;
  if (canonicalSlug !== slug) redirect(`/components/${canonicalSlug}`);

  const item = getRegistryItem(canonicalSlug);

  if (!item) notFound();

  const componentSources = await Promise.all(
    item.files.map(async (file) => ({
      target: file.target,
      code: await readFile(
        join(/* turbopackIgnore: true */ process.cwd(), file.path),
        "utf8",
      ),
    })),
  );

  return (
    <main className="component-detail-layout" id="main-content" tabIndex={-1}>
      <article className="component-detail-article">
      <div className="component-breadcrumb"><Link href="/components">Components</Link><span aria-hidden="true">/</span><span>{item.name}</span></div>

      <section className="detail-heading" id="overview">
        <span className="eyebrow"><span className="eyebrow-dot" /> {item.category.toUpperCase()}</span>
        <div className="detail-title-row">
          <div>
            <h1>{item.name}</h1>
            <p>{item.description}</p>
          </div>
          <span className="dependency-badge">
            <PackageCheck aria-hidden="true" size={14} />
            {item.dependencies.length} {item.dependencies.length === 1 ? "dependency" : "dependencies"}
          </span>
        </div>
        <div className="detail-meta-tags">
          <span className={`status-tag status-${item.status}`}>{item.status}</span>
          {item.tags.map((tag) => <span className="detail-tag" key={tag}>{tag}</span>)}
        </div>
      </section>

      <InteractivePlayground item={item} key={item.id} sourceFiles={componentSources} />

      <div className="detail-docs-grid">
        <section className="sidebar-card" id="props">
          <h2>Supported props</h2>
          <div className="props-list">
            {item.props.map((prop) => (
              <div className="prop-item" key={prop.name}>
                <div className="prop-topline">
                  <code>{prop.name}</code>
                  {prop.default && <span>default {prop.default}</span>}
                </div>
                <code className="prop-type">{prop.type}</code>
                <p>{prop.description}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="detail-docs-aside">
          <section className="sidebar-card">
            <h2>Dependencies</h2>
            <p className="sidebar-copy">Only what this component needs.</p>
            <div className="dependency-list">
              {item.dependencies.map((dependency) => <span key={dependency}>{dependency}</span>)}
            </div>
            {item.registryDependencies.length > 0 && (
              <div className="dependency-list">
                {item.registryDependencies.map((dependency) => <span key={dependency}>{dependency}</span>)}
              </div>
            )}
          </section>
          <section className="sidebar-card accessibility-card" id="accessibility">
            <h2><ShieldCheck aria-hidden="true" size={15} /> Accessibility</h2>
            <p className="sidebar-copy">{item.accessibility}</p>
          </section>
          <Link className="sidebar-link" href="/components">
            Browse components <ArrowUpRight aria-hidden="true" size={14} />
          </Link>
        </div>
      </div>
      </article>
      <ComponentToc key={item.id} />
    </main>
  );
}
