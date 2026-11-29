"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export type AnimatedButtonProps = Omit<
  ComponentProps<typeof motion.button>,
  "children" | "whileHover" | "whileTap"
> & {
  children: ReactNode;
  variant?: "solid" | "outline";
};

export function AnimatedButton({
  children,
  className = "",
  variant = "solid",
  ...props
}: AnimatedButtonProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.button
      type="button"
      whileHover={reduceMotion ? undefined : { y: -2, scale: 1.015 }}
      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-5 text-sm font-semibold tracking-[-0.01em] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b5f36d] ${
        variant === "solid"
          ? "bg-[#c6ff7a] text-[#12200b] hover:bg-[#d4ff9b]"
          : "border border-white/15 bg-white/[0.035] text-white hover:border-white/30 hover:bg-white/[0.08]"
      } ${className}`}
      {...props}
    >
      <span>{children}</span>
      <svg
        aria-hidden="true"
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none motion-reduce:transition-none"
        fill="none"
        viewBox="0 0 16 16"
      >
        <path
          d="M4.25 11.75 11.5 4.5M5 4.5h6.5V11"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    </motion.button>
  );
}
