"use client";
import "./animated-carousel.css";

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
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, Math.min(Number.isFinite(initialIndex) ? Math.floor(initialIndex) : 0, slides.length - 1)));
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
    if (event.pointerType === "mouse" || (event.target instanceof Element && event.target.closest("a,button,input,textarea,select,[contenteditable=true]"))) return;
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
      className={`reign-folio ${className ?? ""}`}
      onFocus={(event) => {
        if (!(event.target instanceof HTMLButtonElement && event.target === rotationControlRef.current)) {
          setIsPaused(true);
        }
      }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget && event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable=true]")) return;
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
      <div className="reign-folio-heading"><span>{ariaLabel}</span><span aria-hidden="true">{String(safeIndex + 1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</span></div>
      <div
        className="reign-folio-stage"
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
            className="reign-folio-page"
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
      <div className="reign-folio-controls">
        {autoplay && !prefersReducedMotion && (
          <button
            ref={rotationControlRef}
            aria-label={isPlaying ? "Pause automatic slide rotation" : "Start automatic slide rotation"}
            aria-pressed={isPlaying}
            className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#60a5fa]/50 hover:text-[#60a5fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60a5fa] motion-reduce:transition-none"
            onClick={() => setIsPaused((paused) => !paused)}
            type="button"
          >
            {isPlaying ? "Pause" : "Play"}
          </button>
        )}
        <button
          aria-label="Previous slide"
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#60a5fa]/50 hover:text-[#60a5fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60a5fa] motion-reduce:transition-none"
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
                className="reign-folio-spine"
                onClick={() => goTo(index)}
                type="button"
              ><span aria-hidden="true">{String(index+1).padStart(2,"0")}</span></button>
            ))}
          </div>
        )}
        <button
          aria-label="Next slide"
          className="inline-flex min-h-10 items-center justify-center rounded-full border border-white/10 px-4 text-sm text-slate-200 transition-colors hover:border-[#60a5fa]/50 hover:text-[#60a5fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60a5fa] motion-reduce:transition-none"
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
