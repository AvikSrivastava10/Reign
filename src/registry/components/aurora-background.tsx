"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";

export interface AuroraBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  colorA?: string;
  colorB?: string;
  intensity?: number;
  speed?: number;
}

export function AuroraBackground({
  children,
  className = "",
  colorA = "#4f46e5",
  colorB = "#0ea5a4",
  intensity = 0.65,
  speed = 28,
  style,
  ...props
}: AuroraBackgroundProps) {
  const reduceMotion = useReducedMotion();
  const opacity = Number.isFinite(intensity) ? Math.max(0, Math.min(intensity, 1)) : 0.65;
  const duration = Number.isFinite(speed) ? Math.max(8, Math.min(speed, 120)) : 28;

  return (
    <div
      {...props}
      className={`relative isolate overflow-hidden rounded-2xl bg-slate-950 text-white ${className}`}
      style={style}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-1/2 z-0 blur-3xl"
        animate={reduceMotion ? { rotate: 0, scale: 1 } : { rotate: 360, scale: [1, 1.08, 1] }}
        style={{
          backgroundImage: `radial-gradient(48% 48% at 38% 42%, ${colorA}, transparent 72%), radial-gradient(44% 50% at 66% 57%, ${colorB}, transparent 72%)`,
          opacity,
        }}
        transition={reduceMotion ? { duration: 0 } : { duration, repeat: Infinity, ease: "linear" }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
