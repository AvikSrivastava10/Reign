"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export interface RippleImage { src: string; alt: string; id?: string; title?: string; description?: string }
export interface RippleImageCardProps {
  images: readonly RippleImage[];
  duration?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
}

export function RippleImageCard({ images, duration = 0.8, onIndexChange, className = "" }: RippleImageCardProps) {
  const [index, setIndex] = useState(0);
  const [wave, setWave] = useState<{ next: number; x: number; y: number; radius: number; ready: boolean } | null>(null);
  const reduced = useReducedMotion();
  const current = Math.min(index, Math.max(0, images.length - 1));
  const seconds = Number.isFinite(duration) ? Math.max(0.1, Math.min(3, duration)) : 0.8;
  function complete(next: number) { setIndex(next); setWave(null); onIndexChange?.(next); }
  if (!images.length) return <p role="status">Add images to reveal.</p>;
  return <div className={`w-full max-w-md ${className}`}>
    <button type="button" disabled={images.length < 2 || !!wave} aria-label={`Next image. Current: ${images[current].alt}`} aria-busy={!!wave}
      className="relative block aspect-[3/4] w-full overflow-hidden rounded-3xl bg-slate-900 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
      onClick={event => {
        const next = (current + 1) % images.length;
        if (reduced) { complete(next); return; }
        const box = event.currentTarget.getBoundingClientRect();
        const x = event.detail === 0 ? box.width / 2 : event.clientX - box.left;
        const y = event.detail === 0 ? box.height / 2 : event.clientY - box.top;
        setWave({ next, x, y, radius: Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y)), ready: false });
      }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Standalone image transition. */}
      <img src={images[current].src} alt={images[current].alt} className="absolute inset-0 h-full w-full object-cover" />
      {wave && <motion.div className="absolute inset-0" initial={{ clipPath: `circle(0px at ${wave.x}px ${wave.y}px)` }}
        animate={{ clipPath: `circle(${wave.ready ? wave.radius : 0}px at ${wave.x}px ${wave.y}px)` }} transition={{ duration: seconds, ease: [0.22, 1, 0.36, 1] }} onAnimationComplete={() => { if (wave.ready) complete(wave.next); }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- Load before revealing, keep current image on error. */}
        <img src={images[wave.next]?.src} alt="" aria-hidden="true" className="h-full w-full object-cover" onLoad={() => setWave(previous => previous ? { ...previous, ready: true } : null)} onError={() => setWave(null)} />
      </motion.div>}
      <span aria-hidden="true" className="absolute bottom-4 left-4 rounded-full border border-white/30 bg-black/60 px-4 py-2 text-xs backdrop-blur">{wave ? "Revealing…" : images.length > 1 ? "Click to reveal ↗" : "Single image"}</span>
    </button>
    <p role="status" className="mt-3 text-center text-xs text-slate-400">{current + 1} / {images.length} · {images[current].alt}</p>
  </div>;
}
