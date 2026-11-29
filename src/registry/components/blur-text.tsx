"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";

export type BlurTextDirection = "up" | "down" | "left" | "right";
export type BlurTextTrigger = "in-view" | "immediate";

export interface BlurTextProps {
  text: string;
  className?: string;
  direction?: BlurTextDirection;
  duration?: number;
  stagger?: number;
  trigger?: BlurTextTrigger;
}

const directionOffset: Record<BlurTextDirection, { x: number; y: number }> = {
  up: { x: 0, y: 12 },
  down: { x: 0, y: -12 },
  left: { x: 12, y: 0 },
  right: { x: -12, y: 0 },
};

function subscribeToNothing() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function BlurText({
  text,
  className = "",
  direction = "up",
  duration = 0.5,
  stagger = 0.04,
  trigger = "in-view",
}: BlurTextProps) {
  const reduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const hasReducedMotion = isMounted && reduceMotion === true;
  const offset = directionOffset[direction];
  const words = text.split(/\s+/).filter(Boolean);

  return (
    <motion.p
      className={className}
      initial={hasReducedMotion ? false : "hidden"}
      animate={hasReducedMotion || trigger === "immediate" ? "visible" : undefined}
      whileInView={trigger === "in-view" && !hasReducedMotion ? "visible" : undefined}
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: hasReducedMotion ? 0 : Math.max(0, stagger) } },
      }}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, index) => (
          <motion.span
            className="inline-block"
            key={`${word}-${index}`}
            style={{ marginRight: index < words.length - 1 ? "0.28em" : undefined }}
            variants={{
              hidden: { opacity: 0, filter: "blur(10px)", ...offset },
              visible: {
                opacity: 1,
                filter: "blur(0px)",
                x: 0,
                y: 0,
                transition: { duration: hasReducedMotion ? 0 : Math.max(0, duration), ease: "easeOut" },
              },
            }}
          >
            {word}
          </motion.span>
        ))}
      </span>
    </motion.p>
  );
}
