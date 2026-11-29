"use client";

import { motion, useReducedMotion } from "motion/react";

export interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  direction?: "up" | "down" | "left" | "right";
  align?: "left" | "center" | "right";
  trigger?: "in-view" | "immediate";
}

export function TextReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.035,
  duration = 0.48,
  direction = "up",
  align = "center",
  trigger = "in-view",
}: TextRevealProps) {
  const reduceMotion = useReducedMotion();
  const hiddenOffset = {
    up: { y: 12 },
    down: { y: -12 },
    left: { x: 14 },
    right: { x: -14 },
  }[direction];

  return (
    <motion.p
      className={className}
      style={{ textAlign: align }}
      initial={reduceMotion ? false : "hidden"}
      animate={!reduceMotion && trigger === "immediate" ? "visible" : undefined}
      whileInView={!reduceMotion && trigger === "in-view" ? "visible" : undefined}
      viewport={{ once: true, amount: 0.65 }}
      variants={{
        hidden: {},
        visible: { transition: { delayChildren: delay, staggerChildren: stagger } },
      }}
    >
      <span className="sr-only">{text}</span>
      {text.split(" ").map((word, index) => (
        <span
          aria-hidden="true"
          className="mr-[0.28em] inline-block last:mr-0"
          key={`${word}-${index}`}
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, ...hiddenOffset, filter: "blur(5px)" },
              visible: {
                opacity: 1,
                y: 0,
                x: 0,
                filter: "blur(0px)",
                transition: { duration, ease: [0.22, 1, 0.36, 1] },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </motion.p>
  );
}
