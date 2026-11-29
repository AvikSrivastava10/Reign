"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";

export interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  glowColor?: string;
}

export function GlowCard({
  children,
  className = "",
  glowColor = "rgba(190, 255, 116, 0.3)",
  ...props
}: GlowCardProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={`group/glow relative isolate rounded-[1.4rem] border border-white/[0.12] bg-[#111510] p-px ${className}`}
      {...props}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px -z-10 rounded-[inherit] blur-xl"
        style={{ background: `radial-gradient(70% 70% at 50% 50%, ${glowColor}, transparent)` }}
        initial={{ opacity: 0.14 }}
        whileHover={reduceMotion ? undefined : { opacity: 0.75 }}
        transition={{ duration: reduceMotion ? 0 : 0.3 }}
      />
      <div className="relative h-full overflow-hidden rounded-[calc(1.4rem-1px)] bg-[#111510]">
        {children}
      </div>
    </div>
  );
}
