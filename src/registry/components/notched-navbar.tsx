"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./notched-navbar.css";
export interface NotchedNavbarItem { id: string; label: string; icon?: ReactNode; href?: string; disabled?: boolean }
export interface NotchedNavbarProps { items: readonly NotchedNavbarItem[]; activeItem?: string; onNavigate?: (id: string) => void; outlineColor?: string; actions?: ReactNode; className?: string }
export function NotchedNavbar({ items, activeItem, onNavigate, outlineColor = "#ee4b2b", actions, className = "" }: NotchedNavbarProps) {
  const [selected, setSelected] = useState(items[0]?.id ?? "");
  const refs = useRef(new Map<string, HTMLAnchorElement | HTMLButtonElement>());
  const current = activeItem ?? selected;
  const activeIndex = Math.max(0, items.findIndex(item => item.id === current));
  const activeLabel = items[activeIndex]?.label ?? "";
  return <nav aria-label="Notched Navbar" className={`reign-notched-navbar ${className}`} style={{ "--nav-outline": outlineColor } as CSSProperties} onKeyDown={event => {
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
    <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="reign-notched-navbar-outline" aria-hidden="true"><path data-navbar-shape="notched" d={`M8 10 H992 Q996 10 996 14 V72 H${Math.min(948, 30 + (activeIndex + .5) * 940 / Math.max(1, items.length)) + 42} L${30 + (activeIndex + .5) * 940 / Math.max(1, items.length)} 108 L${Math.max(52, 30 + (activeIndex + .5) * 940 / Math.max(1, items.length)) - 42} 72 H8 Q4 72 4 68 V14 Q4 10 8 10 Z`} fill="#000" stroke={outlineColor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/></svg>
    <div className="reign-notched-navbar-items">
      {items.map((item, index) => { const content = <><span className="reign-nav-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span className="reign-notched-navbar-icon" aria-hidden="true">{item.icon ?? item.label.slice(0, 1)}</span><span className="reign-notched-navbar-label">{item.label}</span></>; const props = { "aria-label": item.label, "aria-current": current === item.id ? "page" as const : undefined, className: "reign-notched-navbar-item", onClick: () => { if (!item.disabled) { if (activeItem === undefined) setSelected(item.id); onNavigate?.(item.id); } } };
        return item.href && !item.disabled ? <a key={item.id} {...props} href={item.href} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</a> : <button key={item.id} {...props} type="button" disabled={item.disabled} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</button>;
      })}
    </div>
    <div className="reign-nav-dock"><span className="reign-nav-readout"><small>CURRENT / {String(activeIndex + 1).padStart(2, "0")}</small><strong>{activeLabel}</strong></span>{actions !== undefined && <div className="reign-nav-actions">{actions}</div>}</div>
  </nav>;
}
