"use client";
import { useId, type CSSProperties } from "react";
import "./interlocking-image-chain.css";
export interface InterlockingImageChainItem { id: string; image: string; title: string; description: string }
export interface InterlockingImageChainProps { items: readonly InterlockingImageChainItem[]; className?: string; outlineColor?: string }
export function InterlockingImageChain({ items, className = "", outlineColor = "#639cff" }: InterlockingImageChainProps) {
  const gradient = useId().replace(/:/g, "");
  const height = Math.max(280, (items.length - 1) * 190 + 280);
  return <div className={`reign-chain ${className}`} style={{ "--chain-height": height, "--chain-color": outlineColor } as CSSProperties}>
    <div className="reign-chain-stage" style={{ aspectRatio: `560 / ${height}` }}>
      <svg className="reign-chain-links" viewBox={`0 0 560 ${height}`} aria-hidden="true">
        <defs><linearGradient id={gradient} x2="1" y2="1"><stop stopColor="#c6ddff"/><stop offset="1" stopColor={outlineColor}/></linearGradient></defs>
        {items.map((item, i) => <rect key={item.id} x={i % 2 ? 218 : 18} y={i * 190 + 12} width="324" height="254" rx="44" fill="none" stroke={`url(#${gradient})`} strokeWidth="9" />)}
      </svg>
      {items.map((item, i) => <article className="reign-chain-card" key={item.id} style={{ left: `${(i % 2 ? 224 : 24) / 5.6}%`, top: `${(i * 190 + 18) / height * 100}%`, height: `${242 / height * 100}%` }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Reusable source accepts ordinary image URLs. */}
        <img src={item.image} alt={item.title} loading="lazy" />
        <div><h3>{item.title}</h3><p>{item.description}</p></div>
      </article>)}
      <svg className="reign-chain-crossings" viewBox={`0 0 560 ${height}`} aria-hidden="true">
        {items.slice(1).map((item, index) => { const i = index + 1, x = i % 2 ? 218 : 342, y = i * 190 + 12; const d = i % 2 ? `M${x} ${y+88} V${y+44} Q${x} ${y} ${x+44} ${y} H${x+86}` : `M${x} ${y+88} V${y+44} Q${x} ${y} ${x-44} ${y} H${x-86}`; return <g key={item.id}><path d={d} fill="none" stroke="#f7f9ff" strokeWidth="21"/><path d={d} fill="none" stroke={`url(#${gradient})`} strokeWidth="9" strokeLinecap="round"/></g>; })}
      </svg>
    </div>
  </div>;
}
