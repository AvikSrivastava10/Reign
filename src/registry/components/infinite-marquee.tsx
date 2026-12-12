"use client";

import { motion, useMotionValue, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { ComponentProps, ReactNode } from "react";

export interface InfiniteMarqueeProps extends Omit<ComponentProps<"div">, "children"> {
  children: ReactNode;
  direction?: "left" | "right" | "up" | "down";
  duration?: number;
  gap?: number;
  pauseOnHover?: boolean;
  pauseOnFocus?: boolean;
  ariaLabel?: string;
}

export function InfiniteMarquee({
  children,
  direction = "left",
  duration = 24,
  gap = 24,
  pauseOnHover = true,
  pauseOnFocus = true,
  ariaLabel,
  className,
  style,
  ...props
}: InfiniteMarqueeProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);
  const [distance, setDistance] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isVertical = direction === "up" || direction === "down";
  const movesBackward = direction === "left" || direction === "up";
  const safeGap = Number.isFinite(gap) ? Math.max(0, gap) : 0;
  const safeDuration = Number.isFinite(duration) ? Math.max(0.1, duration) : 24;
  const isPaused = (pauseOnHover && hovered) || (pauseOnFocus && focused);
  const offset = useMotionValue(0);
  const positionRef = useRef(0);

  useLayoutEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const measure = () => {
      const bounds = group.getBoundingClientRect();
      const size = isVertical ? bounds.height : bounds.width;
      const nextDistance = size + safeGap;
      setDistance(nextDistance);
      const containerBounds = containerRef.current?.getBoundingClientRect();
      const viewport = isVertical ? containerBounds?.height : containerBounds?.width;
      if (nextDistance > 0 && viewport !== undefined) {
        setCopies(Math.max(2, Math.ceil(viewport / nextDistance) + 1));
      }
    };

    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => window.removeEventListener("resize", measure);
    }

    const observer = new ResizeObserver(measure);
    observer.observe(group);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [isVertical, safeGap]);

  useEffect(() => {
    if (distance <= 0) return;
    positionRef.current = movesBackward || prefersReducedMotion ? 0 : -distance;
    offset.set(positionRef.current);
  }, [distance, movesBackward, offset, prefersReducedMotion]);

  useEffect(() => {
    if (isPaused || prefersReducedMotion || distance <= 0) return;

    let frame = 0;
    let previousTime = 0;
    const sign = movesBackward ? -1 : 1;
    const tick = (time: number) => {
      if (previousTime === 0) previousTime = time;
      const elapsed = Math.min(64, time - previousTime);
      previousTime = time;
      const next = positionRef.current + sign * (distance / safeDuration) * (elapsed / 1000);
      positionRef.current = sign < 0
        ? (next <= -distance ? next + distance : next)
        : (next >= 0 ? next - distance : next);
      offset.set(positionRef.current);
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [distance, isPaused, movesBackward, offset, prefersReducedMotion, safeDuration]);

  const groupClassName = isVertical
    ? "flex flex-col"
    : "flex w-max flex-row";
  const groupStyle = { gap: safeGap, flex: "0 0 auto" };
  const duplicateStyle = isVertical
    ? { gap: safeGap, paddingTop: safeGap, flex: "0 0 auto" }
    : { gap: safeGap, paddingLeft: safeGap, flex: "0 0 auto" };

  return (
    <div
      aria-label={ariaLabel}
      ref={containerRef}
      style={{ ...style, ...(isVertical ? { maxHeight: style?.maxHeight ?? 192 } : {}) }}
      className={`overflow-hidden ${className ?? ""}`}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onFocusCapture={() => {
        setFocused(true);
      }}
      onMouseEnter={() => {
        setHovered(true);
      }}
      onMouseLeave={() => setHovered(false)}
      role={ariaLabel ? "region" : undefined}
      {...props}
    >
      <motion.div
        className={isVertical ? "flex w-max flex-col" : "flex w-max flex-row"}
        initial={false}
        style={{
          x: isVertical ? 0 : offset,
          y: isVertical ? offset : 0,
        }}
      >
        <div ref={groupRef} className={groupClassName} style={groupStyle}>
          {children}
        </div>
        {Array.from({ length: copies - 1 }, (_, index) => (
          <div
            key={index}
            aria-hidden="true"
            className={groupClassName}
            inert
            style={duplicateStyle}
          >
            {children}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
