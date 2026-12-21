"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export interface ImageCardSlide { id: string; src: string; alt: string; title?: string; description?: string }
export interface ImageCardCarouselProps {
  images: readonly ImageCardSlide[];
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  depth?: number;
  className?: string;
  ariaLabel?: string;
}

/** A perspective deck with real depth, keyboard navigation, and controlled selection. */
export function ImageCardCarousel({ images, index, defaultIndex = 0, onIndexChange, depth = 140, className = "", ariaLabel = "Image deck" }: ImageCardCarouselProps) {
  const [internalIndex, setIndex] = useState(defaultIndex);
  const reduced = useReducedMotion();
  const requested = index ?? internalIndex;
  const current = Number.isFinite(requested) ? Math.max(0, Math.min(images.length - 1, Math.floor(requested))) : 0;
  const distance = Number.isFinite(depth) ? Math.max(40, Math.min(300, depth)) : 140;
  function go(next: number) {
    if (!images.length) return;
    const value = (next + images.length) % images.length;
    if (index === undefined) setIndex(value);
    onIndexChange?.(value);
  }
  if (!images.length) return <p role="status">Add images to build a deck.</p>;
  return (
    <section aria-label={ariaLabel} aria-roledescription="carousel" className={`w-full min-w-0 text-white ${className}`}>
      <div className="relative h-96 overflow-hidden rounded-3xl bg-slate-950" style={{ perspective: 1000 }}>
        {images.map((image, i) => {
          let offset = (i - current + images.length) % images.length;
          if (offset > images.length / 2) offset -= images.length;
          const active = i === current;
          return (
            <motion.figure key={image.id} aria-hidden={!active} inert={!active} aria-label={`Slide ${i + 1} of ${images.length}`} role="group"
              className="absolute inset-y-6 left-1/2 m-0 w-[min(65%,260px)] overflow-hidden rounded-2xl border border-white/20 bg-slate-900 shadow-2xl"
              initial={false} animate={{ x: `calc(-50% + ${offset * 65}%)`, z: reduced ? 0 : -Math.abs(offset) * distance, rotateY: reduced ? 0 : offset * -25, scale: active ? 1 : 0.86, opacity: Math.abs(offset) > 2 ? 0 : active ? 1 : 0.45 }}
              transition={{ duration: reduced ? 0 : 0.45 }} style={{ zIndex: images.length - Math.abs(offset) }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- Standalone React registry component. */}
              <img src={image.src} alt={image.alt} className="h-full w-full object-cover" draggable={false} />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/60 to-transparent p-5 pt-16">
                <p className="text-lg font-semibold">{image.title ?? image.alt}</p>
                {image.description && <p className="mt-1 text-xs text-white/70">{image.description}</p>}
              </figcaption>
            </motion.figure>
          );
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3" onKeyDown={event => {
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); go(current + (event.key === "ArrowRight" ? 1 : -1)); }
        if (event.key === "Home" || event.key === "End") { event.preventDefault(); go(event.key === "Home" ? 0 : images.length - 1); }
      }}>
        <button type="button" aria-label="Previous image" disabled={images.length < 2} onClick={() => go(current - 1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-40">←</button>
        <span role="status" aria-live="polite" className="text-xs tabular-nums">{current + 1} / {images.length} · {images[current]?.title ?? images[current]?.alt}</span>
        <button type="button" aria-label="Next image" disabled={images.length < 2} onClick={() => go(current + 1)} className="rounded-full border border-white/25 px-4 py-2 focus-visible:outline-2 focus-visible:outline-blue-300 disabled:opacity-40">→</button>
      </div>
    </section>
  );
}
