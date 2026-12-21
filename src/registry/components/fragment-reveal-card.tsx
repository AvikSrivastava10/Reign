"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

export interface FragmentRevealCardProps {
  src: string;
  alt: string;
  fragmentSize?: number;
  lifetime?: number;
  className?: string;
}
interface Fragment { key: string; x: number; y: number; expires: number }

export function FragmentRevealCard({ src, alt, fragmentSize = 12, lifetime = 1200, className = "" }: FragmentRevealCardProps) {
  const id = useId().replace(/:/g, "");
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [fullColor, setFullColor] = useState(false);
  const last = useRef("");
  const reduced = useReducedMotion();
  const size = Number.isFinite(fragmentSize) ? Math.max(4, Math.min(30, fragmentSize)) : 12;
  const life = Number.isFinite(lifetime) ? Math.max(200, Math.min(5000, lifetime)) : 1200;
  // Keep masks bounded and expire them while the pointer is stationary, too.
  useEffect(() => {
    if (!fragments.length) return;
    const timer = window.setTimeout(() => setFragments(current => current.filter(fragment => fragment.expires > Date.now())), Math.max(0, Math.min(...fragments.map(fragment => fragment.expires)) - Date.now()) + 1);
    return () => window.clearTimeout(timer);
  }, [fragments]);
  return <figure className={`m-0 w-full max-w-md ${className}`}>
    <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-slate-900" onPointerMove={event => {
      if (reduced || fullColor) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const x = Math.floor((event.clientX - box.left) / box.width * 100 / size) * size;
      const y = Math.floor((event.clientY - box.top) / box.height * 100 / size) * size;
      const key = `${src}:${x}:${y}`;
      if (last.current === key) return;
      last.current = key;
      setFragments(current => [...current.filter(fragment => fragment.key !== key).slice(-59), { key, x, y, expires: Date.now() + life }]);
    }} onPointerLeave={() => { last.current = ""; }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Grayscale base remains semantic. */}
      <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" style={{ filter: fullColor ? "none" : "grayscale(1)" }} />
      <svg aria-hidden="true" className="absolute inset-0 h-full w-full" viewBox="0 0 300 400" preserveAspectRatio="none">
        <defs><clipPath id={`${id}-fragments`}><g>{fragments.filter(fragment => fragment.key.startsWith(`${src}:`)).map(fragment => <rect key={fragment.key} x={fragment.x * 3} y={fragment.y * 4} width={size * 3} height={size * 4} />)}</g></clipPath></defs>
        <image href={src} width="300" height="400" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-fragments)`} />
      </svg>
      <span aria-hidden="true" className="absolute bottom-4 left-4 rounded-full bg-black/65 px-4 py-2 text-xs text-white">Trace to restore color</span>
    </div>
    <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
      <span>{alt}</span>
      <button type="button" aria-pressed={fullColor} className="rounded-full border border-white/25 px-3 py-2 text-white focus-visible:outline-2 focus-visible:outline-amber-300" onClick={() => { setFullColor(current => !current); setFragments([]); }}> {fullColor ? "Reset to grayscale" : "Reveal all colors"}</button>
    </figcaption>
  </figure>;
}
