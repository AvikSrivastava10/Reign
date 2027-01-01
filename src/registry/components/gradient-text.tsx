"use client";

import { motion } from "motion/react";
import { useSyncExternalStore, type ComponentProps, type ReactNode } from "react";

const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function useReducedMotionPreference() {
  return useSyncExternalStore(
    subscribeToReducedMotion,
    () => window.matchMedia(reducedMotionQuery).matches,
    () => false,
  );
}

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
  fromColor = "#60a5fa",
  toColor = "#7de3ff",
  direction = "horizontal",
  speed = 4,
  animated = true,
  className = "",
  style,
  ...spanProps
}: GradientTextProps) {
  const reduceMotion = useReducedMotionPreference();
  const shouldAnimate = animated && !reduceMotion;
  const duration = Number.isFinite(speed) ? Math.min(30, Math.max(1, speed)) : 4;
  const endPosition = direction === "vertical"
    ? "0% 100%"
    : direction === "diagonal" ? "100% 100%" : "100% 0%";

  return (
    <motion.span
      {...spanProps}
      animate={shouldAnimate
        ? { backgroundPosition: ["0% 0%", endPosition, "0% 0%"] }
        : { backgroundPosition: "0% 0%" }}
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        display: "inline-block",
        color: "transparent",
        paddingBlock: "0.12em",
        backgroundImage: shouldAnimate
          ? `linear-gradient(${directionDegrees[direction]}deg, ${fromColor} 0%, ${toColor} 50%, ${fromColor} 100%)`
          : `linear-gradient(${directionDegrees[direction]}deg, ${fromColor}, ${toColor})`,
        backgroundSize: shouldAnimate
          ? direction === "vertical" ? "100% 200%" : direction === "horizontal" ? "200% 100%" : "200% 200%"
          : "100% 100%",
        backgroundPosition: "0% 0%",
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
