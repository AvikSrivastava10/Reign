"use client";

import { motion } from "motion/react";
import "./animated-button.css";
import type { ComponentProps, ReactNode } from "react";

export type AnimatedButtonProps = Omit<
  ComponentProps<typeof motion.button>,
  "children" | "whileHover" | "whileTap" | "size"
> & {
  children: ReactNode;
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  status?: "idle" | "loading" | "success";
  motionIntensity?: "subtle" | "balanced" | "expressive";
};

export function AnimatedButton({
  children,
  className = "",
  variant = "solid",
  size = "md",
  motionIntensity = "balanced",
  disabled = false,
  status = "idle",
  ...props
}: AnimatedButtonProps) {
  return (
    <motion.button
      {...props}
      type={props.type ?? "button"}
      disabled={disabled || status === "loading"}
      aria-busy={status === "loading" || undefined}
      data-status={status}
      data-size={size}
      data-variant={variant}
      data-intensity={motionIntensity}
      className={`reign-action ${className}`}
    >
      <span className="reign-action-label">{children}</span>
      <span className="reign-action-channel" aria-hidden="true"><i /><i /><i /></span>
      <span className="reign-action-block" aria-hidden="true">
        {status === "success" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m5 12 4 4L19 6" /></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>}
      </span>
      <span className="sr-only" role="status">{status === "loading" ? "Loading" : status === "success" ? "Complete" : ""}</span>
    </motion.button>
  );
}
