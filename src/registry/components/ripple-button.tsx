"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, MouseEvent, MouseEventHandler, ReactNode } from "react";
import { useRef, useState, useSyncExternalStore } from "react";

type Ripple = { id: number; left: number; top: number; diameter: number };

function subscribeToNothing() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export interface RippleButtonProps extends Omit<
  ComponentProps<typeof motion.button>,
  "children" | "onClick" | "size" | "whileHover" | "whileTap"
> {
  children: ReactNode;
  variant?: "solid" | "outline";
  size?: "sm" | "md" | "lg";
  rippleColor?: string;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export function RippleButton({
  children,
  className = "",
  disabled = false,
  onClick,
  rippleColor = "#ffffff",
  size = "md",
  variant = "solid",
  type = "button",
  ...props
}: RippleButtonProps) {
  const reduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(subscribeToNothing, getClientSnapshot, getServerSnapshot);
  const hasReducedMotion = isMounted && reduceMotion === true;
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const nextId = useRef(0);
  const sizeClasses = {
    sm: "min-h-9 px-4 text-xs",
    md: "min-h-11 px-6 text-sm",
    lg: "min-h-14 px-8 text-base",
  }[size];

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!hasReducedMotion) {
      const bounds = event.currentTarget.getBoundingClientRect();
      const diameter = Math.max(bounds.width, bounds.height) * 2;
      const pointerX = event.detail === 0 ? bounds.width / 2 : event.clientX - bounds.left;
      const pointerY = event.detail === 0 ? bounds.height / 2 : event.clientY - bounds.top;
      const ripple = {
        id: nextId.current++,
        left: pointerX - diameter / 2,
        top: pointerY - diameter / 2,
        diameter,
      };
      setRipples((current) => [...current.slice(-5), ripple]);
    }

    onClick?.(event);
  }

  return (
    <motion.button
      {...props}
      className={`relative isolate inline-flex items-center justify-center overflow-hidden rounded-xl font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-300 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses} ${
        variant === "solid"
          ? "bg-blue-300 text-slate-950 hover:bg-blue-200"
          : "border border-white/20 bg-white/5 text-white hover:bg-white/10"
      } ${className}`}
      disabled={disabled}
      onClick={handleClick}
      type={type}
      whileTap={hasReducedMotion || disabled ? undefined : { scale: 0.98 }}
    >
      {ripples.map((ripple) => (
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute z-0 rounded-full"
          key={ripple.id}
          onAnimationComplete={() => {
            setRipples((current) => current.filter((entry) => entry.id !== ripple.id));
          }}
          style={{
            left: ripple.left,
            top: ripple.top,
            width: ripple.diameter,
            height: ripple.diameter,
            backgroundColor: rippleColor,
          }}
          initial={{ scale: 0, opacity: 0.32 }}
          animate={{ scale: 1, opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
      ))}
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
