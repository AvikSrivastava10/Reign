import type { Metadata } from "next";
import { ArrowRight, BookOpen, Braces, Package, Sparkles } from "lucide-react";
import Link from "next/link";
import { CodePanel } from "@/components/site/code-panel";
import { registryItems } from "@/lib/registry";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Learn how to use, install, and contribute to Reigns UI.",
};

const guides = [
  {
    icon: Package,
    title: "Installation",
    description: "Add the motion dependency and copy only the components you need.",
    href: "#installation",
  },
  {
    icon: Braces,
    title: "Registry format",
    description: "See how metadata maps source files, dependencies, and install targets.",
    href: "#registry",
  },
  {
    icon: Sparkles,
    title: "Motion principles",
    description: "Keep interaction purposeful, quick, and respectful of reduced motion.",
    href: "#motion",
  },
];

const registryExample = registryItems[0];

export default function DocsPage() {
  return (
    <main className="page-shell docs-shell">
      <section className="page-heading">
        <span className="eyebrow"><BookOpen aria-hidden="true" size={13} /> THE FIELD GUIDE</span>
        <h1>Good motion<br /><span>starts with intent.</span></h1>
        <p>Everything you need to bring Reigns components into your project and make them your own.</p>
      </section>

      <div className="docs-layout">
        <nav aria-label="Documentation sections" className="docs-toc">
          <span className="toc-label">ON THIS PAGE</span>
          {guides.map((guide) => <a href={guide.href} key={guide.href}>{guide.title}</a>)}
          <a href="#components">Component index</a>
        </nav>

        <div className="docs-body">
          <div className="guide-grid">
            {guides.map(({ icon: Icon, ...guide }) => (
              <a className="guide-card" href={guide.href} key={guide.title}>
                <Icon aria-hidden="true" size={17} />
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
                <ArrowRight aria-hidden="true" className="guide-arrow" size={15} />
              </a>
            ))}
          </div>

          <section className="docs-section" id="installation">
            <div className="docs-section-heading">
              <span className="section-index">01</span>
              <div><h2>Installation</h2><p>Components are copied into your codebase, so you stay in control.</p></div>
            </div>
            <CodePanel code="npm install motion" label="Install the animation runtime" language="bash" />
            <div className="prose-block">
              <h3>Copy a component</h3>
              <p>Choose a component from the collection and copy its source file into your project. Reigns components use Tailwind utility classes and do not require a separate package import from this repository.</p>
              <p>Each component page lists its exact source path, suggested destination, required npm dependencies, props, and complete source.</p>
            </div>
          </section>

          <section className="docs-section" id="registry">
            <div className="docs-section-heading">
              <span className="section-index">02</span>
              <div><h2>Registry format</h2><p>A small manifest with the details a future installer needs.</p></div>
            </div>
            <CodePanel
              code={JSON.stringify({
                id: registryExample.id,
                name: registryExample.name,
                type: registryExample.type,
                category: registryExample.category,
                tags: registryExample.tags,
                status: registryExample.status,
                dependencies: registryExample.dependencies,
                files: registryExample.files,
                documentation: registryExample.documentation,
                preview: registryExample.preview,
                playground: { controls: registryExample.playground.controls.slice(0, 2) },
                usage: registryExample.usage,
              }, null, 2)}
              label="registry/registry.json"
              language="json"
            />
            <div className="prose-block">
              <h3>CLI-ready, not CLI-dependent</h3>
              <p>The metadata uses a shadcn-compatible item shape. A future installer can resolve source paths, detect existing targets, and install listed npm dependencies without coupling the website to those files.</p>
              <Link className="inline-doc-link" href="/components">Explore all {registryItems.length} components <ArrowRight aria-hidden="true" size={14} /></Link>
            </div>
          </section>

          <section className="docs-section" id="motion">
            <div className="docs-section-heading">
              <span className="section-index">03</span>
              <div><h2>Motion principles</h2><p>Movement should clarify what changed, then get out of the way.</p></div>
            </div>
            <div className="principle-list">
              <div><span>01</span><p><strong>Respect the setting.</strong> Components use Motion’s reduced-motion preference to remove expressive movement where it matters.</p></div>
              <div><span>02</span><p><strong>Keep it brief.</strong> Short spring and easing curves make controls feel responsive without delaying action.</p></div>
              <div><span>03</span><p><strong>Make it optional.</strong> Source is yours to edit; tune the motion to your product’s voice.</p></div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
