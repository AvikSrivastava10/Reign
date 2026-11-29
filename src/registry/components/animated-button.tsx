"use client";

import { motion, useReducedMotion } from "motion/react";
import { useSyncExternalStore } from "react";
import type { ComponentProps, ReactNode } from "react";

export type AnimatedButtonProps = Omit<
  ComponentProps<typeof motion.button>,
  "children" | "whileHover" | "whileTap" | "size"
> & {
  children: ReactNode;
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  motionIntensity?: "subtle" | "balanced" | "expressive";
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

export function AnimatedButton({
  children,
  className = "",
  variant = "solid",
  size = "md",
  motionIntensity = "balanced",
  disabled = false,
  ...props
}: AnimatedButtonProps) {
  const reduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const hasReducedMotion = isMounted && reduceMotion === true;
  const hoverMotion = {
    subtle: { y: -1, scale: 1.005 },
    balanced: { y: -2, scale: 1.015 },
    expressive: { y: -3, scale: 1.035 },
  }[motionIntensity];
  const sizeClasses = {
    sm: "min-h-9 gap-2 px-4 text-xs",
    md: "min-h-12 gap-3 px-5 text-sm",
    lg: "min-h-14 gap-3.5 px-7 text-base",
  }[size];

  return (
    <motion.button
      type="button"
      disabled={disabled}
      whileHover={hasReducedMotion || disabled ? undefined : hoverMotion}
      whileTap={hasReducedMotion || disabled ? undefined : { scale: motionIntensity === "subtle" ? 0.99 : 0.97 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`group inline-flex items-center justify-center rounded-full font-semibold tracking-[-0.01em] transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#b5f36d] disabled:cursor-not-allowed disabled:opacity-45 ${
        variant === "solid"
          ? "bg-[#c6ff7a] text-[#12200b] hover:bg-[#d4ff9b]"
          : "border border-white/15 bg-white/[0.035] text-white hover:border-white/30 hover:bg-white/[0.08]"
      } ${sizeClasses} ${className}`}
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
