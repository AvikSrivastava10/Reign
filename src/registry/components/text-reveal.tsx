"use client";

import { motion, useReducedMotion } from "motion/react";

export interface TextRevealProps {
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}

export function TextReveal({
  text,
  className = "",
  delay = 0,
  stagger = 0.035,
}: TextRevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.p
      aria-label={text}
      className={className}
      initial={reduceMotion ? false : "hidden"}
      whileInView={reduceMotion ? undefined : "visible"}
      viewport={{ once: true, amount: 0.65 }}
      variants={{
        hidden: {},
        visible: { transition: { delayChildren: delay, staggerChildren: stagger } },
      }}
    >
      {text.split(" ").map((word, index) => (
        <span
          aria-hidden="true"
          className="mr-[0.28em] inline-block last:mr-0"
          key={`${word}-${index}`}
        >
          <motion.span
            className="inline-block"
            variants={{
              hidden: { opacity: 0, y: 12, filter: "blur(5px)" },
              visible: {
                opacity: 1,
                y: 0,
                filter: "blur(0px)",
                transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] },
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
