"use client";
import { useId, useState, type HTMLAttributes, type ReactNode, type CSSProperties } from "react";
import "./glow-card.css";
export interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  details?: ReactNode;
  revealLabel?: string;
  glowColor?: string;
  glowIntensity?: number;
  radius?: number;
}
export function GlowCard({ children, details, revealLabel = "Open sleeve", className = "", glowColor = "#ee4b2b", glowIntensity = .75, radius = 12, style, ...props }: GlowCardProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <div {...props} className={`reign-sleeve ${className}`} data-open={open} style={{ ...style, borderRadius: Number.isFinite(radius) ? Math.max(0, Math.min(96, radius)) : 12, "--sleeve-accent": glowColor, "--sleeve-strength": Number.isFinite(glowIntensity) ? Math.min(1, Math.max(0, glowIntensity)) : .75, "--sleeve-radius": `${Number.isFinite(radius) ? Math.max(0, Math.min(96, radius)) : 12}px` } as CSSProperties}>
    <div className="reign-sleeve-frame" aria-hidden="true"><span /></div>
    <div className="reign-sleeve-insert">{children}</div>
    {details !== undefined && <><button type="button" className="reign-sleeve-pull" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? "Close sleeve" : revealLabel}<span aria-hidden="true">{open ? "−" : "+"}</span></button><div id={id} className="reign-sleeve-details" hidden={!open}>{details}</div></>}
  </div>;
}
