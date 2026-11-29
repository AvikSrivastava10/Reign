import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, PackageCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CodePanel } from "@/components/site/code-panel";
import { ComponentPreview } from "@/components/previews/component-preview";
import { getRegistryItem, registryItems } from "@/lib/registry";

interface ComponentPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return registryItems.map((item) => ({ slug: item.name }));
}

export async function generateMetadata({ params }: ComponentPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = getRegistryItem(slug);

  return item
    ? { title: item.title, description: item.description }
    : { title: "Component not found" };
}

export default async function ComponentDetailPage({ params }: ComponentPageProps) {
  const { slug } = await params;
  const item = getRegistryItem(slug);

  if (!item) notFound();

  const componentSource = await readFile(
    join(process.cwd(), "src", "registry", "components", `${item.name}.tsx`),
    "utf8",
  );

  return (
    <main className="page-shell detail-shell">
      <Link className="back-link" href="/components">
        <ArrowLeft aria-hidden="true" size={14} /> All components
      </Link>

      <section className="detail-heading">
        <span className="eyebrow"><span className="eyebrow-dot" /> {item.category.toUpperCase()}</span>
        <div className="detail-title-row">
          <div>
            <h1>{item.title}</h1>
            <p>{item.description}</p>
          </div>
          <span className="dependency-badge">
            <PackageCheck aria-hidden="true" size={14} />
            {item.dependencies.length} {item.dependencies.length === 1 ? "dependency" : "dependencies"}
          </span>
        </div>
      </section>

      <section aria-label={`${item.title} live preview`} className="detail-preview">
        <div className="preview-label"><span /> LIVE PREVIEW</div>
        <ComponentPreview name={item.preview.component} />
      </section>

      <div className="detail-content-grid">
        <div className="detail-main-column">
          <section className="docs-section">
            <div className="docs-section-heading">
              <span className="section-index">01</span>
              <div><h2>Installation</h2><p>Bring the dependency in, then add the source to your project.</p></div>
            </div>
            <CodePanel code={item.install} label="Dependency" language="bash" />
            <div className="source-note">
              <span>Source file</span>
              <code>{item.files[0].path}</code>
              <span className="source-target">Copy to <code>{item.files[0].target}</code></span>
            </div>
            <p className="cli-note">The registry already describes source and target paths. The <code>reigns-ui add</code> CLI is planned, not yet published.</p>
          </section>

          <section className="docs-section">
            <div className="docs-section-heading">
              <span className="section-index">02</span>
              <div><h2>Usage</h2><p>Import it from wherever you placed the source file.</p></div>
            </div>
            <CodePanel code={`import { ${item.title === "Glow Border Card" ? "GlowCard" : item.title.replaceAll(" ", "")} } from "@/components/ui/${item.name}";\n\n${item.usage}`} label="Example" language="tsx" />
          </section>

          <section className="docs-section">
            <div className="docs-section-heading">
              <span className="section-index">03</span>
              <div><h2>Source</h2><p>Readable, editable React source. Make it yours.</p></div>
            </div>
            <CodePanel code={componentSource} label={item.files[0].target} language="tsx" />
          </section>
        </div>

        <aside className="detail-sidebar">
          <section className="sidebar-card">
            <h2>Props</h2>
            <div className="props-list">
              {item.props.map((prop) => (
                <div className="prop-item" key={prop.name}>
                  <div className="prop-topline"><code>{prop.name}</code>{prop.default && <span>default {prop.default}</span>}</div>
                  <code className="prop-type">{prop.type}</code>
                  <p>{prop.description}</p>
                </div>
              ))}
            </div>
          </section>
          <section className="sidebar-card">
            <h2>Dependencies</h2>
            <p className="sidebar-copy">Small by design. Only what the interaction needs.</p>
            <div className="dependency-list">
              {item.dependencies.map((dependency) => <span key={dependency}>{dependency}</span>)}
            </div>
          </section>
          <Link className="sidebar-link" href="/docs">
            Read the docs <ArrowUpRight aria-hidden="true" size={14} />
          </Link>
        </aside>
      </div>
    </main>
  );
}
