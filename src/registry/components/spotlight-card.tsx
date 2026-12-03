"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import type { HTMLAttributes, PointerEvent, PointerEventHandler, ReactNode } from "react";

export interface SpotlightCardProps extends Omit<HTMLAttributes<HTMLDivElement>, "onPointerMove" | "onPointerLeave"> {
  children: ReactNode;
  spotlightColor?: string;
  intensity?: number;
  spotlightSize?: number;
  radius?: number;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
  onPointerLeave?: PointerEventHandler<HTMLDivElement>;
}

export function SpotlightCard({
  children,
  className = "",
  intensity = 0.35,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  radius = 20,
  spotlightColor = "#60a5fa",
  spotlightSize = 240,
  style,
  ...props
}: SpotlightCardProps) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const opacity = useSpring(0, { stiffness: 240, damping: 28 });
  const radiusValue = Number.isFinite(spotlightSize) ? Math.max(40, spotlightSize) : 240;
  const intensityValue = Number.isFinite(intensity) ? Math.max(0, Math.min(intensity, 1)) : 0.35;
  const cornerRadius = Number.isFinite(radius) ? Math.max(0, Math.min(radius, 96)) : 20;
  const spotlight = useMotionTemplate`radial-gradient(${radiusValue}px circle at ${pointerX}px ${pointerY}px, ${spotlightColor}, transparent 70%)`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    if (reduceMotion || event.pointerType === "touch") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(event.clientX - bounds.left);
    pointerY.set(event.clientY - bounds.top);
  }

  function handlePointerEnter(event: PointerEvent<HTMLDivElement>) {
    onPointerEnter?.(event);
    if (!reduceMotion && event.pointerType !== "touch") opacity.set(intensityValue);
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    opacity.set(0);
  }

  return (
    <div
      {...props}
      className={`group/spotlight relative isolate overflow-hidden border border-white/10 bg-slate-950 p-6 text-white ${className}`}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      style={{ ...style, borderRadius: cornerRadius }}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: spotlight, opacity }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
