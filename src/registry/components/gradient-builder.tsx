"use client";
import { useState } from "react";
export interface GradientBuilderProps {
    title?: string;
    className?: string;
    onValueChange?: (gradient: string) => void;
}
/** Choose two colors and an angle to generate a CSS gradient. */
export function GradientBuilder({ title = "Gradient Builder", className = "", onValueChange }: GradientBuilderProps) {
    const [from, setFrom] = useState("#60a5fa");
    const [to, setTo] = useState("#a78bfa");
    const [angle, setAngle] = useState(90);
    const gradient = `linear-gradient(${angle}deg, ${from}, ${to})`;
    return (<div className={`w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <fieldset><legend>{title}</legend><div className="mb-4 h-24 rounded-xl" aria-label="Gradient preview" role="img" style={{ background: gradient }}/><label>Start color<input type="color" value={from} onChange={e => { setFrom(e.target.value); onValueChange?.('linear-gradient(' + angle + 'deg, ' + e.target.value + ', ' + to + ')'); }}/></label><label>End color<input type="color" value={to} onChange={e => { setTo(e.target.value); onValueChange?.('linear-gradient(' + angle + 'deg, ' + from + ', ' + e.target.value + ')'); }}/></label><label>Angle<input className="rounded-lg border border-white/20 bg-slate-900 p-2 focus-visible:outline-2 focus-visible:outline-blue-300" type="range" min={0} max={360} value={angle} onChange={e => { setAngle(Number(e.target.value)); onValueChange?.('linear-gradient(' + e.target.value + 'deg, ' + from + ', ' + to + ')'); }}/></label><code className="block break-all">{gradient}</code></fieldset>
    </div>);
}
