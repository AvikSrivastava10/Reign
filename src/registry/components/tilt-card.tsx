"use client";

import { motion, useMotionTemplate, useReducedMotion, useSpring } from "motion/react";
import type { ComponentProps, PointerEvent, PointerEventHandler, ReactNode } from "react";

export interface TiltCardProps extends Omit<ComponentProps<typeof motion.div>, "onPointerMove" | "onPointerLeave"> {
  children: ReactNode;
  maxTilt?: number;
  scale?: number;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
  onPointerLeave?: PointerEventHandler<HTMLDivElement>;
}

export function TiltCard({
  children,
  className = "",
  maxTilt = 10,
  onPointerLeave,
  onPointerMove,
  scale = 1.03,
  style,
  ...props
}: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 24 });
  const scaleValue = useSpring(1, { stiffness: 220, damping: 24 });
  const tilt = Math.max(0, Math.min(maxTilt, 30));
  const hoverScale = Math.max(0.95, Math.min(scale, 1.15));
  const transform = useMotionTemplate`perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scaleValue})`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    if (reduceMotion) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width;
    const vertical = (event.clientY - bounds.top) / bounds.height;
    rotateX.set((0.5 - vertical) * tilt);
    rotateY.set((horizontal - 0.5) * tilt);
    scaleValue.set(hoverScale);
  }

  function handlePointerLeave(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    rotateX.set(0);
    rotateY.set(0);
    scaleValue.set(1);
  }

  return (
    <motion.div
      {...props}
      className={`relative border border-white/10 bg-slate-950 p-6 text-white shadow-xl shadow-black/20 ${className}`}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      style={{ ...style, borderRadius: style?.borderRadius ?? 20, transform: reduceMotion ? style?.transform : transform, transformStyle: "preserve-3d" }}
    >
      {children}
    </motion.div>
  );
}
