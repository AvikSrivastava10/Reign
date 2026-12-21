"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export interface CursorTrailImage { src: string; alt: string; id?: string; title?: string; description?: string }
export interface CursorImageTrailProps {
  images: readonly CursorTrailImage[];
  children?: ReactNode;
  spacing?: number;
  lifetime?: number;
  className?: string;
}
interface Stamp { id: number; x: number; y: number; image: CursorTrailImage; expires: number }

export function CursorImageTrail({ images, children, spacing = 65, lifetime = 900, className = "" }: CursorImageTrailProps) {
  const [stamps, setStamps] = useState<Stamp[]>([]);
  const sequence = useRef(0);
  const last = useRef<{ x: number; y: number } | null>(null);
  const reduced = useReducedMotion();
  const gap = Number.isFinite(spacing) ? Math.max(20, spacing) : 65;
  const life = Number.isFinite(lifetime) ? Math.max(200, Math.min(3000, lifetime)) : 900;
  useEffect(() => {
    if (!stamps.length) return;
    const timer = window.setTimeout(() => setStamps(current => current.filter(stamp => stamp.expires > Date.now())), Math.max(0, Math.min(...stamps.map(stamp => stamp.expires)) - Date.now()) + 1);
    return () => window.clearTimeout(timer);
  }, [stamps]);
  function add(x: number, y: number) {
    if (!images.length) return;
    const id = sequence.current++;
    setStamps(current => [...current.slice(-11), { id, x, y, image: images[id % images.length], expires: Date.now() + life }]);
    last.current = { x, y };
  }
  return <div className={`relative isolate flex min-h-96 w-full items-center justify-center overflow-hidden rounded-3xl border border-white/15 bg-slate-950 p-8 text-center text-white ${className}`}
    onPointerMove={event => {
      if (reduced || event.pointerType === "touch") return;
      const box = event.currentTarget.getBoundingClientRect();
      const x = event.clientX - box.left, y = event.clientY - box.top;
      if (!last.current || Math.hypot(x - last.current.x, y - last.current.y) >= gap) add(x, y);
    }} onPointerLeave={() => { last.current = null; }} onPointerDown={event => {
      if (event.pointerType !== "touch") return;
      const box = event.currentTarget.getBoundingClientRect(); add(event.clientX - box.left, event.clientY - box.top);
    }}>
    <div className="relative z-20 max-w-sm space-y-4">
      {children ?? <><p className="text-xs uppercase tracking-[0.3em] text-amber-200">An archive in motion</p><h3 className="text-4xl font-medium">Leave a legend in your wake.</h3></>}
      <button type="button" disabled={!images.length} onClick={() => add(80 + (sequence.current * 71) % 200, 80 + (sequence.current * 43) % 180)} className="rounded-full border border-white/25 bg-slate-950/80 px-4 py-2 text-xs focus-visible:outline-2 focus-visible:outline-amber-300">Show next image</button>
      <p className="text-xs text-white/50">Move your cursor, tap, or use the button.</p>
    </div>
    <AnimatePresence>{stamps.map(stamp => <motion.div key={stamp.id} aria-hidden="true" data-trail-stamp className="pointer-events-none absolute z-10 h-36 w-28 overflow-hidden rounded-xl border border-white/30 shadow-xl" style={{ left: stamp.x, top: stamp.y }}
      initial={{ opacity: 0, scale: reduced ? 1 : 0.7, rotate: reduced ? 0 : (stamp.id % 5 - 2) * 7, x: "-50%", y: "-50%" }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: reduced ? 1 : 0.8, y: reduced ? "-50%" : "-80%" }} transition={{ duration: reduced ? 0 : 0.25 }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- Decorative trail. */}
      <img src={stamp.image.src} alt="" className="h-full w-full object-cover" />
    </motion.div>)}</AnimatePresence>
    <span role="status" className="sr-only">{stamps[stamps.length - 1]?.image.alt ?? ""}</span>
  </div>;
}
