"use client";
import "./shimmer-button.css";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export interface ShimmerButtonProps extends Omit<
  ComponentProps<typeof motion.button>,
  "children" | "whileFocus" | "whileHover"
> {
  children: ReactNode;
  shimmerColor?: string;
  speed?: number;
  intensity?: number;
  variant?: "solid" | "outline";
}

export function ShimmerButton({
  children,
  className = "",
  disabled = false,
  shimmerColor = "#ffffff",
  speed = 1.1,
  intensity = 0.55,
  variant = "solid",
  type = "button",
  ...props
}: ShimmerButtonProps) {
  const reduceMotion = useReducedMotion();
  const duration = Number.isFinite(speed) ? Math.max(0.35, Math.min(speed, 5)) : 1.1;
  const opacity = Number.isFinite(intensity) ? Math.max(0, Math.min(intensity, 1)) : 0.55;
  const canShimmer = !reduceMotion && !disabled;

  return (
    <motion.button
      {...props}
      data-variant={variant}
      className={`reign-shimmer-button ${className}`}
      disabled={disabled}
      initial="idle"
      type={type}
      whileFocus={canShimmer ? "shimmer" : undefined}
      whileHover={canShimmer ? "shimmer" : undefined}
    >
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-[-80%] left-[-35%] z-0 w-1/3 rotate-12"
        style={{
          backgroundImage: `linear-gradient(90deg, transparent, ${shimmerColor}, transparent)`,
          opacity,
        }}
        variants={{
          idle: { x: "-150%" },
          shimmer: { x: "520%", transition: { duration, ease: "easeInOut" } },
        }}
      />
      <span className="reign-shimmer-slots" aria-hidden="true"><i /><i /><i /></span>
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
