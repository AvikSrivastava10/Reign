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

export function InterlockingImageChain({ items, className = "", outlineColor = "#639cff" }: InterlockingImageChainProps) {
  const instance = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gradient = `${instance}-outline`;
  const height = Math.max(280, (items.length - 1) * 190 + 280);

  return <div className={`reign-chain ${className}`}>
    <svg className="reign-chain-stage" viewBox={`0 0 560 ${height}`} role="group" aria-label="Interlocking image chain">
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="560" y2={height}>
          <stop stopColor="#c6ddff" />
          <stop offset="1" stopColor={outlineColor} />
        </linearGradient>
        {items.map((item, index) => <clipPath id={`${instance}-tile-${index}`} key={item.id}>
          <rect x={index % 2 ? 218 : 18} y={index * 190 + 12} width="324" height="254" rx="44" />
        </clipPath>)}
        {items.map((item, index) => <mask id={`${instance}-outline-${index}`} key={item.id} maskUnits="userSpaceOnUse" x="0" y="0" width="560" height={height}>
          <rect width="560" height={height} fill="white" />
          {index > 0 && <circle cx={index % 2 ? 218 : 342} cy={(index - 1) * 190 + 266} r="10" fill="black" />}
          {index < items.length - 1 && <circle cx={index % 2 ? 218 : 342} cy={(index + 1) * 190 + 12} r="10" fill="black" />}
        </mask>)}
      </defs>
      {items.map((item, index) => {
        const x = index % 2 ? 218 : 18;
        const y = index * 190 + 12;
        return <g className="reign-chain-card" role="article" aria-label={item.title} key={item.id}>
          <image href={item.image} x={x} y={y} width="324" height="254" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${instance}-tile-${index})`} role="img" aria-label={item.title} />
        </g>;
      })}
      <g aria-hidden="true">
        {items.map((item, index) => <rect key={item.id} x={index % 2 ? 218 : 18} y={index * 190 + 12} width="324" height="254" rx="44" fill="none" stroke={`url(#${gradient})`} strokeWidth="9" mask={`url(#${instance}-outline-${index})`} />)}
      </g>
      <g className="reign-chain-crossings" aria-hidden="true">
        {items.slice(1).map((item, index) => {
          const crossingX = (index + 1) % 2 ? 218 : 342;
          const crossingY = index * 190 + 266;
          const path = `M${crossingX - 18} ${crossingY} H${crossingX + 18}`;
          const upperX = (index + 1) % 2 ? 342 : 218;
          const upperY = (index + 1) * 190 + 12;
          const upperPath = `M${upperX - 18} ${upperY} H${upperX + 18}`;
          return <g key={item.id}>
            <path d={upperPath} fill="none" stroke={`url(#${gradient})`} strokeWidth="9" />
            <path d={path} fill="none" stroke={`url(#${gradient})`} strokeWidth="9" />
          </g>;
        })}
      </g>
    </svg>
  </div>;
}
