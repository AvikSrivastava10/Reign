"use client";
import "./magnetic-button.css";

import { motion, useReducedMotion, useSpring } from "motion/react";
import type { ComponentProps, PointerEvent, PointerEventHandler, ReactNode } from "react";

export interface MagneticButtonProps extends Omit<
  ComponentProps<typeof motion.button>,
  "children" | "onPointerMove" | "onPointerLeave" | "whileHover" | "whileTap"
> {
  children: ReactNode;
  strength?: number;
  radius?: number;
  variant?: "solid" | "outline";
  onPointerMove?: PointerEventHandler<HTMLButtonElement>;
  onPointerLeave?: PointerEventHandler<HTMLButtonElement>;
}

export function MagneticButton({
  children,
  className = "",
  disabled = false,
  onPointerLeave,
  onPointerMove,
  radius = 96,
  strength = 12,
  style,
  variant = "solid",
  type = "button",
  ...props
}: MagneticButtonProps) {
  const reduceMotion = useReducedMotion();
  const x = useSpring(0, { stiffness: 260, damping: 22 });
  const y = useSpring(0, { stiffness: 260, damping: 22 });
  const pull = Number.isFinite(strength) ? Math.max(0, Math.min(strength, 32)) : 12;
  const influenceRadius = Number.isFinite(radius) ? Math.max(16, Math.min(radius, 320)) : 96;

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    onPointerMove?.(event);
    if (reduceMotion || disabled) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    const offsetX = event.clientX - (bounds.left + bounds.width / 2);
    const offsetY = event.clientY - (bounds.top + bounds.height / 2);
    const influence = Math.max(0, 1 - Math.hypot(offsetX, offsetY) / influenceRadius);
    x.set((offsetX / bounds.width) * pull * influence);
    y.set((offsetY / bounds.height) * pull * influence);
  }

  function handlePointerLeave(event: PointerEvent<HTMLButtonElement>) {
    onPointerLeave?.(event);
    x.set(0);
    y.set(0);
  }

  return (
    <motion.button
      {...props}
      data-variant={variant}
      className={`reign-magnetic-button ${className}`}
      disabled={disabled}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      style={{ ...style, x: reduceMotion || disabled ? 0 : x, y: reduceMotion || disabled ? 0 : y }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      type={type}
    >
      <span className="reign-magnetic-bracket" aria-hidden="true" /><span className="reign-magnetic-label">{children}</span><span className="reign-magnetic-pin" aria-hidden="true" />
    </motion.button>
  );
}
