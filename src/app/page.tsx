import { ArrowRight, ArrowUpRight, Boxes, GitBranch, Layers3, MoveUpRight, Sparkles, WandSparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { GlowCard } from "@/registry/components/glow-card";
import { ComponentPreview } from "@/components/previews/component-preview";
import { registryItems } from "@/lib/registry";
import { getCanonicalUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  alternates: {
    canonical: getCanonicalUrl("/") ?? undefined,
  },
};

const categoryDetails: Record<string, { detail: string; icon: LucideIcon }> = {
  Buttons: { detail: "Actions with a little momentum", icon: MoveUpRight },
  Text: { detail: "Words that know when to move", icon: WandSparkles },
  Cards: { detail: "Surfaces with a softer edge", icon: Layers3 },
};

const categories = [...new Set(registryItems.map((item) => item.category))].map((name) => {
  const category = categoryDetails[name] ?? { detail: "Explore this component family", icon: Boxes };
  const count = registryItems.filter((item) => item.category === name).length;
  return {
    name,
    count: String(count).padStart(2, "0"),
    detail: category.detail,
    icon: category.icon,
    href: `/components?category=${encodeURIComponent(name)}`,
  };
});

export default function Home() {
  return (
    <main id="main-content" tabIndex={-1}>
      <section className="reign-hero" aria-label="Reign">
        <h1 className="sr-only">Reign — Animated React components</h1>
        <Image src="/reign-logo.svg" alt="Reign logo with the king, wordmark and orange underline" width={1200} height={540} className="reign-hero-logo" preload unoptimized />
      </section>
      <section className="collection-links section-container" aria-label="Explore Reign">
        {[
          { href: "/components", label: "Components", detail: "Motion for every interaction", icon: Boxes },
          { href: "/icons", label: "Icons", detail: "Small details. Clear meaning.", icon: Sparkles },
          { href: "/backgrounds", label: "Backgrounds", detail: "Set the atmosphere", icon: Layers3 },
          { href: "/3d-components", label: "3D components", detail: "A new dimension of interaction", icon: MoveUpRight },
        ].map(({ href, label, detail, icon: Icon }) => (
          <Link href={href} key={href} className="collection-link">
            <Icon size={22} aria-hidden="true" /><h2>{label}</h2><p>{detail}</p><ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </section>

      <section className="collection-section" id="collection">
        <div className="section-container">
          <div className="section-heading-row">
            <div>
              <span className="eyebrow"><span className="eyebrow-dot" /> THE COMPONENT COLLECTION</span>
              <h2>Thoughtful motion,<br /><span>one piece at a time.</span></h2>
            </div>
            <div className="section-heading-aside">
              <p>Start with what your interface needs today. Each component is ready to copy, adapt, and make your own.</p>
              <Link className="inline-link" href="/components">Browse all components <ArrowUpRight aria-hidden="true" size={14} /></Link>
            </div>
          </div>

          <div className="home-component-grid">
            {registryItems.slice(0, 6).map((item, index) => (
              <article className={`home-component-card home-card-${index + 1}`} key={item.id}>
                <div className="home-card-preview"><ComponentPreview item={item} /></div>
                <div className="home-card-meta">
                  <div>
                    <span>{item.category} / {String(index + 1).padStart(2, "0")}</span>
                    <h3><Link href={item.documentation.route}>{item.name}</Link></h3>
                  </div>
                  <Link aria-label={`View ${item.name}`} className="round-arrow" href={item.documentation.route}>
                    <ArrowUpRight aria-hidden="true" size={15} />
                  </Link>
                </div>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="categories-section">
        <div className="section-container categories-layout">
          <div className="categories-intro">
            <span className="eyebrow"><span className="eyebrow-dot" /> A LITTLE ORDER</span>
            <h2>Find your<br /><span>starting point.</span></h2>
            <p>Each piece belongs to a growing family. Start with what your interface needs today.</p>
          </div>
          <div className="category-list">
            {categories.map(({ icon: Icon, ...category }) => (
              <Link className="category-row" href={category.href} key={category.name}>
                <span className="category-icon"><Icon aria-hidden="true" size={18} /></span>
                <span className="category-description"><strong>{category.name}</strong><small>{category.detail}</small></span>
                <span className="category-count">{category.count}</span>
                <ArrowUpRight aria-hidden="true" className="category-arrow" size={16} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="installation-section">
        <div className="section-container installation-layout">
          <div className="installation-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> YOUR CODE, YOUR RULES</span>
            <h2>Keep the source.<br /><span>Make it yours.</span></h2>
            <p>Reign components are designed to live in your project. No black boxes, no runtime dependency on our site. Just the code you choose and the freedom to change it.</p>
            <Link className="text-link" href="/components">Explore the source <ArrowRight aria-hidden="true" size={14} /></Link>
          </div>
          <GlowCard className="install-card" glowColor="var(--brand)">
            <div className="install-card-top"><span><i /> SOURCE AVAILABLE</span><span>{String(registryItems.length).padStart(2, "0")} COMPONENTS</span></div>
            <div className="install-command">Copy source or use the local CLI.<br />npm publishing is not available yet.</div>
            <div className="install-file">
              <span className="file-icon"><Boxes aria-hidden="true" size={16} /></span>
              <div><strong>animated-button.tsx</strong><small>src/registry/components/</small></div>
              <ArrowUpRight aria-hidden="true" size={15} />
            </div>
            <div className="install-card-foot"><span>Copy into your project</span><span className="green-check">âœ“</span></div>
          </GlowCard>
        </div>
      </section>

      <section className="principles-section">
        <div className="section-container">
          <div className="principles-heading">
            <span className="eyebrow"><Sparkles aria-hidden="true" size={13} /> A FEW THINGS WE BELIEVE</span>
            <h2>Motion should<br /><span>mean something.</span></h2>
          </div>
          <div className="principle-cards">
            <article><span>01 / PURPOSEFUL</span><h3>Every motion<br />has a reason.</h3><p>Movement guides attention, confirms an action, or brings a little joy. Nothing just wiggles.</p></article>
            <article><span>02 / CONSIDERED</span><h3>Accessible by<br />default.</h3><p>Reduced-motion preferences matter. Interaction should feel good for everyone.</p></article>
            <article><span>03 / YOURS</span><h3>Open source.<br />Open ended.</h3><p>Read it, remix it, and send something back. The best systems are built together.</p></article>
          </div>
        </div>
      </section>

      <section className="contribute-section">
        <div className="contribute-inner">
          <div className="contribute-mark"><GitBranch aria-hidden="true" size={21} /></div>
          <div className="contribute-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> BUILT IN THE OPEN</span>
            <h2>Good things get<br /><span>better together.</span></h2>
            <p>Reign is early by design. Explore the source, share an idea, or help shape what comes next.</p>
          </div>
          <a className="contribute-button" href="https://github.com/AvikSrivastava10/Reigns" rel="noreferrer" target="_blank">
            Visit the repository <ArrowUpRight aria-hidden="true" size={15} />
          </a>
          <span className="contribute-decoration" aria-hidden="true">R.</span>
        </div>
      </section>

      <div className="home-bottom-note"><span>REIGN / 2026</span><span>DESIGNED TO FEEL RIGHT <span className="bottom-note-dot" /></span></div>
    </main>
  );
}
