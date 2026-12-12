"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { useState } from "react";

export interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  glowColor?: string;
  glowIntensity?: number;
  radius?: number;
}

export function GlowCard({
  children,
  className = "",
  glowColor = "#60a5fa",
  glowIntensity = 0.75,
  radius = 22,
  onPointerEnter,
  onPointerLeave,
  style,
  ...props
}: GlowCardProps) {
  const reduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const safeIntensity = Number.isFinite(glowIntensity) ? Math.max(0, Math.min(1, glowIntensity)) : 0.75;

  return (
    <div
      className={`group/glow relative isolate border border-white/[0.12] bg-[#111510] p-px ${className}`}
      style={{ ...style, borderRadius: radius }}
      {...props}
      onPointerEnter={(event) => { onPointerEnter?.(event); setHovered(true); }}
      onPointerLeave={(event) => { onPointerLeave?.(event); setHovered(false); }}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] blur-xl"
        style={{ background: `radial-gradient(70% 70% at 50% 50%, ${glowColor}, transparent)` }}
        initial={false}
        animate={{ opacity: hovered ? safeIntensity : safeIntensity * 0.18 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
      />
      <div
        className="relative h-full overflow-hidden bg-[#111510]"
        style={{ borderRadius: Math.max(0, radius - 1) }}
      >
        {children}
      </div>
    </div>
  );
}
