"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./custom-navbar.css";
export type CustomNavbarVariant = "recessed" | "notched" | "offset" | "bat";
export interface CustomNavbarItem { id: string; label: string; icon?: ReactNode; href?: string; disabled?: boolean }
export interface CustomNavbarProps { variant?: CustomNavbarVariant; items: readonly CustomNavbarItem[]; activeItem?: string; onNavigate?: (id: string) => void; outlineColor?: string; className?: string }
export const customNavbarShapes: Record<CustomNavbarVariant, string> = {
  recessed: "M8 10 H992 Q998 10 993 14 L870 94 Q866 98 858 98 H548 L520 80 H8 Q4 80 4 76 V14 Q4 10 8 10 Z",
  notched: "M20 10 H980 Q996 10 996 26 V62 Q996 82 976 82 H552 L500 108 L448 82 H24 Q4 82 4 62 V26 Q4 10 20 10 Z",
  offset: "M8 10 H992 Q996 10 996 14 V40 Q996 44 992 44 H570 Q564 44 560 47 L485 86 H8 Q4 86 4 82 V14 Q4 10 8 10 Z",
  bat: "M4 10 H996 V24 L910 78 H578 L500 112 L422 78 H90 L4 24 Z",
};
export function CustomNavbar({ variant = "recessed", items, activeItem, onNavigate, outlineColor = "#4f86db", className = "" }: CustomNavbarProps) {
  const [selected, setSelected] = useState(items[0]?.id ?? "");
  const refs = useRef(new Map<string, HTMLAnchorElement | HTMLButtonElement>());
  const current = activeItem ?? selected;
  return <nav aria-label={`${variant} navigation`} className={`reign-shaped-nav reign-shaped-nav-${variant} ${className}`} style={{ "--nav-outline": outlineColor } as CSSProperties} onKeyDown={event => {
    const enabled = items.filter(item => !item.disabled); const index = enabled.findIndex(item => refs.current.get(item.id) === event.target);
    if (index < 0 || !enabled.length) return;
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % enabled.length;
    else if (event.key === "ArrowLeft") next = (index - 1 + enabled.length) % enabled.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = enabled.length - 1;
    else return;
    event.preventDefault(); refs.current.get(enabled[next].id)?.focus();
  }}>
    <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="reign-shaped-nav-outline" aria-hidden="true"><path data-navbar-shape={variant} d={customNavbarShapes[variant]} fill="white" stroke={outlineColor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin={variant === "bat" ? "miter" : "round"}/></svg>
    <div className="reign-shaped-nav-items">
      {items.map(item => { const content = <><span className="reign-shaped-nav-icon" aria-hidden="true">{item.icon ?? item.label.slice(0, 1)}</span><span className="reign-shaped-nav-label">{item.label}</span></>; const props = { "aria-label": item.label, "aria-current": current === item.id ? "page" as const : undefined, className: "reign-shaped-nav-item", onClick: () => { if (!item.disabled) { if (activeItem === undefined) setSelected(item.id); onNavigate?.(item.id); } } };
        return item.href && !item.disabled ? <a key={item.id} {...props} href={item.href} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</a> : <button key={item.id} {...props} type="button" disabled={item.disabled} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</button>;
      })}
    </div>
  </nav>;
}
