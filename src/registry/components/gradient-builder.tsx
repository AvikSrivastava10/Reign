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
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="mb-4 h-24 rounded-xl" aria-label="Gradient preview" role="img" style={{ background: gradient }}/><label>Start color<input type="color" value={from} onChange={e => { setFrom(e.target.value); onValueChange?.('linear-gradient(' + angle + 'deg, ' + e.target.value + ', ' + to + ')'); }}/></label><label>End color<input type="color" value={to} onChange={e => { setTo(e.target.value); onValueChange?.('linear-gradient(' + angle + 'deg, ' + from + ', ' + e.target.value + ')'); }}/></label><label>Angle<input type="range" min={0} max={360} value={angle} onChange={e => { setAngle(Number(e.target.value)); onValueChange?.('linear-gradient(' + e.target.value + 'deg, ' + from + ', ' + to + ')'); }}/></label><code className="block break-all">{gradient}</code></fieldset>
    </div>);
}
