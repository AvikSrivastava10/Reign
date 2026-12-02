"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export type GradientTextDirection = "horizontal" | "vertical" | "diagonal";

export interface GradientTextProps extends Omit<ComponentProps<typeof motion.span>, "animate" | "children" | "transition"> {
  children: ReactNode;
  fromColor?: string;
  toColor?: string;
  direction?: GradientTextDirection;
  speed?: number;
  animated?: boolean;
}

const directionDegrees: Record<GradientTextDirection, number> = {
  horizontal: 90,
  vertical: 180,
  diagonal: 135,
};

export function GradientText({
  children,
  fromColor = "#c6ff7a",
  toColor = "#7de3ff",
  direction = "horizontal",
  speed = 4,
  animated = true,
  className = "",
  style,
  ...spanProps
}: GradientTextProps) {
  const reduceMotion = useReducedMotion();
  const shouldAnimate = animated && !reduceMotion;
  const duration = Number.isFinite(speed) ? Math.min(30, Math.max(1, speed)) : 4;

  return (
    <motion.span
      {...spanProps}
      animate={shouldAnimate
        ? { backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"] }
        : { backgroundPosition: "0% 50%" }}
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: `linear-gradient(${directionDegrees[direction]}deg, ${fromColor}, ${toColor})`,
        backgroundSize: shouldAnimate ? "200% 200%" : "100% 100%",
        backgroundClip: "text",
        WebkitBackgroundClip: "text",
        WebkitTextFillColor: "transparent",
        ...style,
      }}
      transition={shouldAnimate
        ? { duration, ease: "linear", repeat: Infinity }
        : { duration: 0 }}
    >
      {children}
    </motion.span>
  );
}
