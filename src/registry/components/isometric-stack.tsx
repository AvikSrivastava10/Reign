"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

export interface IsometricStackItem {
  id: string;
  label: string;
  logo: ReactNode;
}

export interface IsometricStackProps {
  /** Layers are ordered from top to bottom. */
  items?: readonly IsometricStackItem[];
  lift?: number;
  duration?: number;
  className?: string;
  label?: string;
}

function TechnologyLogo({ name }: { name: string }) {
  const content: Record<string, ReactNode> = {
    React: <g fill="none" stroke="#61dafb" strokeWidth="2.5"><ellipse rx="30" ry="11" /><ellipse rx="30" ry="11" transform="rotate(60)" /><ellipse rx="30" ry="11" transform="rotate(120)" /><circle r="5" fill="#61dafb" stroke="none" /></g>,
    JavaScript: <><path fill="#f7df1e" d="M-32-32H32V32H-32Z" /><text x="27" y="23" textAnchor="end" fontFamily="Arial, sans-serif" fontSize="32" fontWeight="700" fill="#111">JS</text></>,
    Python: <><path fill="#3776ab" d="M0-32c-24 0-23 10-23 10v12H1v4h-33s-12-1-12 19 11 19 11 19h10V19s-1-12 12-12h23s11 0 11-11v-18S25-32 0-32Z" transform="translate(0 -5) scale(.8)" /><path fill="#ffd343" d="M0-32c-24 0-23 10-23 10v12H1v4h-33s-12-1-12 19 11 19 11 19h10V19s-1-12 12-12h23s11 0 11-11v-18S25-32 0-32Z" transform="rotate(180) translate(0 -5) scale(.8)" /><circle cx="-11" cy="-23" r="2.5" fill="white" /><circle cx="11" cy="23" r="2.5" fill="white" /></>,
    "Node.js": <><path d="M0-33 29-17V17L0 33-29 17V-17Z" fill="none" stroke="#83cd29" strokeWidth="3" /><text textAnchor="middle" y="10" fontFamily="Arial, sans-serif" fontSize="28" fontWeight="700" fill="#83cd29">JS</text></>,
    Docker: <g fill="#2496ed"><path d="M-34 2H22c5 0 9-2 12-6-1-5 0-9 2-12 5 3 7 7 7 11 5 0 8-1 11-3-2 8-7 12-14 13C33 24 20 32-1 30-20 29-31 19-34 2Z" transform="translate(-5 -1) scale(.85)" />{[[-26,-10],[-13,-10],[0,-10],[13,-10],[-13,-23],[0,-23],[0,-36]].map(([x,y]) => <rect key={`${x}:${y}`} x={x} y={y} width="11" height="11" />)}</g>,
    TypeScript: <><path fill="#3178c6" d="M-32-32H32V32H-32Z" /><text x="27" y="23" textAnchor="end" fontFamily="Arial, sans-serif" fontSize="31" fontWeight="700" fill="white">TS</text></>,
  };
  return <svg width="72" height="72" viewBox="-40 -40 80 80" aria-hidden="true" focusable="false">{content[name]}</svg>;
}

const defaultItems: readonly IsometricStackItem[] = ["React", "JavaScript", "Python", "Node.js", "Docker", "TypeScript"].map(label => ({ id: label, label, logo: <TechnologyLogo name={label} /> }));
const sectionStyle: CSSProperties = { position: "absolute", inset: 0, borderRadius: 16, boxSizing: "border-box", backfaceVisibility: "hidden" };

export function IsometricStack({ items = defaultItems, lift = 145, duration = 480, className = "", label = "Technology stack" }: IsometricStackProps) {
  const [active, setActive] = useState<string | null>(null);
  const activeIndex = items.findIndex(item => item.id === active);
  const elevation = Number.isFinite(lift) ? Math.min(200, Math.max(0, lift)) : 145;
  const milliseconds = Number.isFinite(duration) ? Math.min(2000, Math.max(0, duration)) : 480;
  const height = Math.max(440, 300 + Math.max(0, items.length - 6) * 30);

  return (
    <div
      role="group"
      aria-label={label}
      className={`relative mx-auto w-full max-w-[460px] ${className}`}
      style={{ height, isolation: "isolate" }}
      onPointerLeave={() => setActive(null)}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setActive(null); }}
      onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); setActive(null); } }}
    >
      <div style={{ position: "absolute", left: "50%", top: height - 150, width: 155, height: 155, marginLeft: -77.5, transformStyle: "preserve-3d", transform: "rotateX(55deg) rotateZ(-38deg)" }}>
        {items.map((item, index) => {
          const raised = activeIndex >= 0 && index < activeIndex;
          const z = (items.length - 1 - index) * 35 + (raised ? elevation : 0);
          return (
            <button
              key={item.id}
              type="button"
              aria-label={`Reveal ${item.label} layer`}
              aria-pressed={active === item.id}
              data-stack-layer={item.id}
              data-elevated={raised}
              className="motion-reduce:!transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
              onPointerEnter={event => { if (event.pointerType !== "touch") setActive(item.id); }}
              onFocus={() => setActive(item.id)}
              onClick={() => setActive(item.id)}
              style={{ position: "absolute", inset: 0, padding: 0, border: 0, borderRadius: 16, background: "transparent", cursor: "pointer", transformStyle: "preserve-3d", transform: `translateZ(${z}px)`, transitionProperty: "transform", transitionDuration: `${milliseconds}ms`, transitionTimingFunction: "cubic-bezier(0.2, 0.75, 0.25, 1)" }}
            >
              {Array.from({ length: 32 }, (_, slice) => (
                <span key={slice} aria-hidden="true" data-stack-section="" style={{ ...sectionStyle, background: "#101010", border: "1px solid #191919", transform: `translateZ(${-24 + slice * 0.75}px)` }} />
              ))}
              <span aria-hidden="true" data-stack-top="" style={{ ...sectionStyle, display: "grid", placeItems: "center", background: "linear-gradient(135deg, #222222, #0a0a0a)", border: "1px solid #383838", transform: "translateZ(0px)" }}>{item.logo}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
