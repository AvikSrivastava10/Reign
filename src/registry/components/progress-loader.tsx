"use client";
import type { HTMLAttributes, CSSProperties } from "react";
import "./progress-loader.css";
export interface ProgressLoaderProps extends HTMLAttributes<HTMLDivElement> { value: number; label?: string; color?: string; showValue?: boolean }
export function ProgressLoader({ value, label = "Progress", color = "#deff00", showValue = true, className = "", ...props }: ProgressLoaderProps) {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(value, 100)) : 0;
  return <div {...props} className={`reign-capacity ${className}`} style={{ ...props.style, "--capacity-color": color } as CSSProperties}>
    <div className="reign-capacity-head"><span>{label}</span>{showValue && <strong aria-hidden="true">{Math.round(safeValue)}<small>%</small></strong>}</div>
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={safeValue} aria-valuetext={`${Math.round(safeValue)}%`} className="reign-capacity-cells">
      {Array.from({length:20},(_,index)=><span key={index} aria-hidden="true"><i style={{width:`${Math.max(0,Math.min(100,(safeValue-index*5)*20))}%`}} /></span>)}
    </div>
    <div className="reign-capacity-scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>
  </div>;
}
