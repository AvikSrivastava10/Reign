"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { ComponentProps, PointerEvent, ReactNode } from "react";

export interface AnimatedCarouselProps extends Omit<ComponentProps<"div">, "children"> {
  slides: readonly ReactNode[];
  initialIndex?: number;
  autoplay?: boolean;
  interval?: number;
  loop?: boolean;
  showIndicators?: boolean;
  ariaLabel?: string;
}

export function AnimatedCarousel({
  slides,
  initialIndex = 0,
  autoplay = false,
  interval = 4000,
  loop = true,
  showIndicators = true,
  ariaLabel = "Carousel",
  className,
  ...props
}: AnimatedCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, Math.min(initialIndex, slides.length - 1)));
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const rotationControlRef = useRef<HTMLButtonElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const safeIndex = Math.max(0, Math.min(activeIndex, slides.length - 1));
  const isPlaying = autoplay && !isPaused;

  const goTo = (nextIndex: number) => {
    if (slides.length === 0) return;
    let next = nextIndex;
    if (loop) next = (nextIndex + slides.length) % slides.length;
    else next = Math.max(0, Math.min(nextIndex, slides.length - 1));
    setDirection(nextIndex >= safeIndex ? 1 : -1);
    setActiveIndex(next);
  };

  useEffect(() => {
    if (
      !autoplay
      || !isPlaying
      || prefersReducedMotion
      || hovered
      || slides.length < 2
      || (!loop && safeIndex === slides.length - 1)
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      setDirection(1);
      setActiveIndex((current) => loop ? (current + 1) % slides.length : Math.min(current + 1, slides.length - 1));
    }, Math.max(500, Number.isFinite(interval) ? interval : 4000));
    return () => window.clearInterval(timer);
  }, [autoplay, hovered, interval, isPlaying, loop, prefersReducedMotion, safeIndex, slides.length]);

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse") return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerStart.current = { x: event.clientX, y: event.clientY };
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start) return;
    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    goTo(safeIndex + (deltaX < 0 ? 1 : -1));
  };

  if (slides.length === 0) return null;

  return (
    <div
      aria-label={ariaLabel}
      aria-roledescription="carousel"
      className={`w-full rounded-2xl border border-white/10 bg-slate-950 p-4 text-slate-100 ${className ?? ""}`}
      onFocus={(event) => {
        if (!(event.target instanceof HTMLButtonElement && event.target === rotationControlRef.current)) {
          setIsPaused(true);
        }
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(safeIndex + 1);
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(safeIndex - 1);
        }
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      role="region"
      {...props}
    >
      <div
        className="relative min-h-48 touch-pan-y overflow-hidden rounded-xl bg-gradient-to-br from-slate-900 to-slate-800"
        onPointerDown={handlePointerDown}
        onPointerCancel={() => {
          pointerStart.current = null;
        }}
        onPointerUp={handlePointerUp}
      >
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={safeIndex}
            aria-label={`Slide ${safeIndex + 1} of ${slides.length}`}
            aria-roledescription="slide"
            className="absolute inset-0 flex items-center justify-center p-8 text-center text-lg font-medium"
            initial={prefersReducedMotion ? false : { opacity: 0, x: direction * 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, x: direction * -24 }}
            role="group"
            transition={{ duration: prefersReducedMotion ? 0 : 0.24 }}
          >
            {slides[safeIndex]}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3">
        {autoplay && !prefersReducedMotion && (
          <button
            ref={rotationControlRef}
            aria-label={isPlaying ? "Pause automatic slide rotation" : "Start automatic slide rotation"}
            aria-pressed={isPlaying}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#c6ff7a]/50 hover:text-[#c6ff7a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ff7a] motion-reduce:transition-none"
            onClick={() => setIsPaused((paused) => !paused)}
            type="button"
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
        )}
        <button
          aria-label="Previous slide"
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#c6ff7a]/50 hover:text-[#c6ff7a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ff7a] motion-reduce:transition-none"
          disabled={!loop && safeIndex === 0}
          onClick={() => goTo(safeIndex - 1)}
          type="button"
        >
          Previous
        </button>
        {showIndicators && (
          <div aria-label="Choose slide" className="flex items-center gap-2" role="group">
            {slides.map((_, index) => (
              <button
                key={index}
                aria-current={index === safeIndex ? "true" : undefined}
                aria-label={`Go to slide ${index + 1}`}
                className={`size-2.5 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ff7a] motion-reduce:transition-none ${
                  index === safeIndex ? "bg-[#c6ff7a]" : "bg-white/25 hover:bg-white/50"
                }`}
                onClick={() => goTo(index)}
                type="button"
              />
            ))}
          </div>
        )}
        <button
          aria-label="Next slide"
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#c6ff7a]/50 hover:text-[#c6ff7a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6ff7a] motion-reduce:transition-none"
          disabled={!loop && safeIndex === slides.length - 1}
          onClick={() => goTo(safeIndex + 1)}
          type="button"
        >
          Next
        </button>
      </div>
      <p aria-atomic="true" aria-live="polite" className="sr-only">
        Slide {safeIndex + 1} of {slides.length}
      </p>
    </div>
  );
}
