import { ArrowDown, ArrowRight, ArrowUpRight, Boxes, GitBranch, Layers3, MoveUpRight, Sparkles, WandSparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AnimatedButton } from "@/registry/components/animated-button";
import { GlowCard } from "@/registry/components/glow-card";
import { TextReveal } from "@/registry/components/text-reveal";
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
      <section className="hero-section">
        <div className="hero-grid-line" aria-hidden="true" />
        <div className="hero-content">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> OPEN SOURCE MOTION COMPONENTS</span>
            <h1>Interfaces<br />with <span>a pulse.</span></h1>
            <p className="hero-description">
              Considered React components for the moments that make an interface feel unmistakably alive.
            </p>
            <div className="hero-actions">
              <Link className="button-primary" href="/components">Explore components <ArrowUpRight aria-hidden="true" size={15} /></Link>
              <Link className="button-quiet" href="/docs">Read the docs <ArrowRight aria-hidden="true" size={14} /></Link>
            </div>
            <div className="hero-footnote">
              <span className="status-pulse" /> Built in the open
              <span className="footnote-divider" />
              Copy, adapt, make it yours
            </div>
          </div>

          <div className="hero-art" aria-label="Animated component preview">
            <div className="art-orbit orbit-one" aria-hidden="true" />
            <div className="art-orbit orbit-two" aria-hidden="true" />
            <div className="art-coordinate coordinate-top">FIG. 001 <span>MICRO-INTERACTIONS</span></div>
            <div className="hero-specimen">
              <div className="specimen-header">
                <span className="specimen-leds"><i /><i /><i /></span>
                <span>reigns / playground</span>
                <span className="specimen-live"><i /> LIVE</span>
              </div>
              <div className="specimen-content">
                <div className="specimen-index"><span>01</span> THE FIRST IMPRESSION</div>
                <TextReveal
                  className="specimen-title"
                  delay={0.15}
                  stagger={0.08}
                  text="Make every interaction count."
                />
                <p className="specimen-caption">A little movement. A lot of intention.</p>
                <AnimatedButton className="specimen-button">Feel the difference</AnimatedButton>
              </div>
              <div className="specimen-footer">
                <span>SPRING / 420</span>
                <span>RESPECTS REDUCED MOTION <i /></span>
              </div>
            </div>
            <div className="floating-note note-left"><span className="note-dot" /> Motion, never noise</div>
            <div className="floating-note note-right"><span>0.24</span> sec / response</div>
            <div className="art-coordinate coordinate-bottom">40° 43′ 55.3″ N <span>MADE FOR THE DETAILS</span></div>
          </div>
        </div>
        <a aria-label="Scroll to the component collection" className="scroll-cue" href="#collection"><ArrowDown aria-hidden="true" size={14} /></a>
        <span className="hero-side-note">A SMALL LIBRARY WITH ROOM TO GROW</span>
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
            <Link className="text-link" href="/docs">How installation works <ArrowRight aria-hidden="true" size={14} /></Link>
          </div>
          <GlowCard className="install-card" glowColor="var(--brand)">
            <div className="install-card-top"><span><i /> SOURCE AVAILABLE</span><span>{String(registryItems.length).padStart(2, "0")} COMPONENTS</span></div>
            <div className="install-command">Copy source or use the local CLI.<br />npm publishing is not available yet.</div>
            <div className="install-file">
              <span className="file-icon"><Boxes aria-hidden="true" size={16} /></span>
              <div><strong>animated-button.tsx</strong><small>src/registry/components/</small></div>
              <ArrowUpRight aria-hidden="true" size={15} />
            </div>
            <div className="install-card-foot"><span>Copy into your project</span><span className="green-check">✓</span></div>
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
