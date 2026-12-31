"use client";
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./offset-navbar.css";
export interface OffsetNavbarItem { id: string; label: string; icon?: ReactNode; href?: string; disabled?: boolean }
export interface OffsetNavbarProps { items: readonly OffsetNavbarItem[]; activeItem?: string; onNavigate?: (id: string) => void; outlineColor?: string; actions?: ReactNode; className?: string }
export function OffsetNavbar({ items, activeItem, onNavigate, outlineColor = "#ee4b2b", actions, className = "" }: OffsetNavbarProps) {
  const [selected, setSelected] = useState(items[0]?.id ?? "");
  const refs = useRef(new Map<string, HTMLAnchorElement | HTMLButtonElement>());
  const current = activeItem ?? selected;
  const activeIndex = Math.max(0, items.findIndex(item => item.id === current));
  const activeLabel = items[activeIndex]?.label ?? "";
  return <nav aria-label="Offset Navbar" className={`reign-offset-navbar ${className}`} style={{ "--nav-outline": outlineColor } as CSSProperties} onKeyDown={event => {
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
    <svg viewBox="0 0 1000 120" preserveAspectRatio="none" className="reign-offset-navbar-outline" aria-hidden="true"><path data-navbar-shape="offset" d="M8 10 H992 Q996 10 996 14 V40 Q996 44 992 44 H570 Q564 44 560 47 L485 86 H8 Q4 86 4 82 V14 Q4 10 8 10 Z" fill="#000" stroke={outlineColor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/></svg>
    <div className="reign-offset-navbar-items">
      {items.map((item, index) => { const content = <><span className="reign-nav-index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span className="reign-offset-navbar-icon" aria-hidden="true">{item.icon ?? item.label.slice(0, 1)}</span><span className="reign-offset-navbar-label">{item.label}</span></>; const props = { "aria-label": item.label, "aria-current": current === item.id ? "page" as const : undefined, className: "reign-offset-navbar-item", onClick: () => { if (!item.disabled) { if (activeItem === undefined) setSelected(item.id); onNavigate?.(item.id); } } };
        return item.href && !item.disabled ? <a key={item.id} {...props} href={item.href} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</a> : <button key={item.id} {...props} type="button" disabled={item.disabled} ref={element => { if (element) refs.current.set(item.id, element); else refs.current.delete(item.id); }}>{content}</button>;
      })}
    </div>
    <div className="reign-nav-dock"><span className="reign-nav-readout"><small>CURRENT / {String(activeIndex + 1).padStart(2, "0")}</small><strong>{activeLabel}</strong></span>{actions !== undefined && <div className="reign-nav-actions">{actions}</div>}</div>
  </nav>;
}
