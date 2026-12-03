import type { Metadata } from "next";
import { ArrowRight, BookOpen, Braces, Package, Sparkles } from "lucide-react";
import Link from "next/link";
import { CodePanel } from "@/components/site/code-panel";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Learn how to use, install, and contribute to Reign.",
  alternates: {
    canonical: getCanonicalUrl("/docs") ?? undefined,
  },
};

const guides = [
  {
    icon: Package,
    title: "Installation",
    description: "Install only the components and dependencies your project needs.",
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
        <p>Everything you need to bring Reign components into your project and make them your own.</p>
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
            <CodePanel code={`npx reigns-ui add ${registryExample.id}`} label="Add Animated Button" language="bash" />
            <div className="prose-block">
              <h3>Initialize or inspect</h3>
              <p>Run <code>npx reigns-ui init</code> to create project configuration. Use <code>npx reigns-ui list</code> to browse components or <code>npx reigns-ui info animated-button</code> to inspect files, dependencies, and documentation.</p>
              <p>The CLI detects your framework, language, package manager, and component directory. Review its installation preview before it writes files or installs dependencies.</p>
            </div>
          </section>

          <section className="docs-section" id="registry">
            <div className="docs-section-heading">
              <span className="section-index">02</span>
              <div><h2>Registry format</h2><p>A validated manifest shared by the website and installer.</p></div>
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
                dependencyVersions: registryExample.dependencyVersions,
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
              <h3>CLI and website share one source</h3>
              <p>The metadata uses a shadcn-compatible item shape. The CLI validates the same manifest, resolves only declared source files and dependencies, and never executes downloaded component source.</p>
              <CodePanel
                code={"npx reigns-ui list\nnpx reigns-ui info animated-button\nnpx reigns-ui add animated-button\nnpx reigns-ui init"}
                label="CLI commands"
                language="bash"
              />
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
