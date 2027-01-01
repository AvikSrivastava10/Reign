"use client";
import "./skeleton-loader.css";

import { motion } from "motion/react";
import { useSyncExternalStore, type ComponentProps, type CSSProperties } from "react";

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

export type SkeletonShape = "text" | "circle" | "rectangle" | "custom";

export interface SkeletonLoaderProps extends Omit<
  ComponentProps<typeof motion.div>,
  "animate" | "children" | "initial" | "transition" | "aria-hidden"
> {
  shape?: SkeletonShape;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
  radius?: CSSProperties["borderRadius"];
  speed?: number;
}

export function SkeletonLoader({
  shape = "rectangle",
  width,
  height,
  radius,
  speed = 1.5,
  className = "",
  style,
  ...divProps
}: SkeletonLoaderProps) {
  const reduceMotion = useReducedMotionPreference();
  const dimensions: Record<SkeletonShape, { width: CSSProperties["width"]; height: CSSProperties["height"] }> = {
    text: { width: "100%", height: "0.9rem" },
    circle: { width: "3rem", height: "3rem" },
    rectangle: { width: "12rem", height: "7rem" },
    custom: { width: "100%", height: "4rem" },
  };
  const duration = Number.isFinite(speed) ? Math.min(5, Math.max(0.5, speed)) : 1.5;

  return (
    <motion.div
      {...divProps}
      animate={reduceMotion ? { opacity: 0.55 } : { opacity: [0.42, 0.78, 0.42] }}
      aria-hidden="true"
      className={`reign-placeholder shrink-0 ${className}`}
      data-shape={shape}
      initial={false}
      style={{
        width: width ?? dimensions[shape].width,
        height: height ?? dimensions[shape].height,
        borderRadius: radius ?? (shape === "circle" ? "9999px" : shape === "text" ? "0.35rem" : "0.8rem"),
        ...style,
      }}
      transition={{ duration: reduceMotion ? 0 : duration, ease: "easeInOut", repeat: reduceMotion ? 0 : Infinity }}
    ><span className="reign-placeholder-grid" /><span className="reign-placeholder-mark" /></motion.div>
  );
}
