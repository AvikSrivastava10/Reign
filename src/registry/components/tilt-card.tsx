"use client";

import { motion, useMotionTemplate, useReducedMotion, useSpring } from "motion/react";
import { useId, useState } from "react";
import "./tilt-card.css";
import type { ComponentProps, PointerEvent, PointerEventHandler, ReactNode } from "react";

export interface TiltCardProps extends Omit<ComponentProps<typeof motion.div>, "onPointerMove" | "onPointerLeave"> {
  children: ReactNode;
  details?: ReactNode;
  revealLabel?: string;
  maxTilt?: number;
  scale?: number;
  perspective?: number;
  onPointerMove?: PointerEventHandler<HTMLDivElement>;
  onPointerLeave?: PointerEventHandler<HTMLDivElement>;
}

export function TiltCard({
  children,
  details,
  revealLabel = "Separate layers",
  className = "",
  maxTilt = 10,
  onPointerLeave,
  onPointerMove,
  perspective = 900,
  scale = 1.03,
  style,
  ...props
}: TiltCardProps) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const rotateX = useSpring(0, { stiffness: 220, damping: 24 });
  const rotateY = useSpring(0, { stiffness: 220, damping: 24 });
  const scaleValue = useSpring(1, { stiffness: 220, damping: 24 });
  const tilt = Number.isFinite(maxTilt) ? Math.max(0, Math.min(maxTilt, 30)) : 10;
  const hoverScale = Number.isFinite(scale) ? Math.max(0.95, Math.min(scale, 1.15)) : 1.03;
  const perspectiveValue = Number.isFinite(perspective) ? Math.max(200, Math.min(perspective, 2000)) : 900;
  const transform = useMotionTemplate`perspective(${perspectiveValue}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${scaleValue})`;

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);
    if (reduceMotion) return;

    const bounds = event.currentTarget.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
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
      className={`reign-interleaved relative text-white ${className}`}
      data-open={open}
      onPointerLeave={handlePointerLeave}
      onPointerMove={handlePointerMove}
      style={{
        ...style,
        borderRadius: style?.borderRadius ?? 20,
        transform,
        transformStyle: "preserve-3d",
      }}
    >
      <div className="reign-interleaved-back" aria-hidden="true" />
      <div className="reign-interleaved-front">{children}</div>
      {details !== undefined && <><button type="button" className="reign-interleaved-toggle" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>{open ? "Join layers" : revealLabel}<span aria-hidden="true">{open ? "−" : "+"}</span></button><div id={panelId} hidden={!open} className="reign-interleaved-details">{details}</div></>}
    </motion.div>
  );
}
