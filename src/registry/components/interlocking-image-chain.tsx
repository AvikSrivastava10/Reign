"use client";

import { useId } from "react";
import "./interlocking-image-chain.css";

export interface InterlockingImageChainItem {
  id: string;
  image: string;
  title: string;
  description?: string;
}

export interface InterlockingImageChainProps {
  items: readonly InterlockingImageChainItem[];
  className?: string;
  outlineColor?: string;
}

export function InterlockingImageChain({ items, className = "", outlineColor = "#000000" }: InterlockingImageChainProps) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradient = `${instance}-outline`;
  const height = Math.max(280, (items.length - 1) * 190 + 280);

  return <div className={`reign-chain ${className}`}>
    <svg className="reign-chain-stage" viewBox={`0 0 560 ${height}`} role="group" aria-label="Interlocking image chain">
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="560" y2={height}>
          <stop stopColor="#000000" />
          <stop offset="1" stopColor={outlineColor} />
        </linearGradient>
        {items.map((item, index) => <clipPath id={`${instance}-tile-${index}`} key={item.id}>
          <rect x={index % 2 ? 218 : 18} y={index * 190 + 12} width="324" height="254" rx="44" />
        </clipPath>)}
      </defs>
      {items.map((item, index) => {
        const x = index % 2 ? 218 : 18;
        const y = index * 190 + 12;
        return <g className="reign-chain-card" role="article" aria-label={item.title} key={item.id}>
          <image href={item.image} x={x} y={y} width="324" height="254" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${instance}-tile-${index})`} role="img" aria-label={item.title} />
          <rect x={x} y={y} width="324" height="254" rx="44" fill="none" stroke={`url(#${gradient})`} strokeWidth="9" aria-hidden="true" />
        </g>;
      })}
    </svg>
  </div>;
}
