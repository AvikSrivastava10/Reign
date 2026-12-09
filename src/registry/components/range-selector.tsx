"use client";
import { useState } from "react";
export interface RangeSelectorProps {
    defaultValue?: number;
    onValueChange?: (value: readonly [number, number]) => void;
    title?: string;
    className?: string;
}
/** Two native range inputs with ordered lower and upper bounds. */
export function RangeSelector({ title = "Range Selector", defaultValue = 20, onValueChange, className = "" }: RangeSelectorProps) {
    const [low, updateValue] = useState<number>(Number.isFinite(defaultValue) ? Math.max(0, Math.min(80, defaultValue)) : 20);
    const [high, updateHigh] = useState(80);
    function setLow(next: number) { updateValue(next); onValueChange?.([next, high]); }
    function setHigh(next: number) { updateHigh(next); onValueChange?.([low, next]); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}: {low}–{high}</legend><label>Minimum<input type="range" min={0} max={high} value={low} onChange={e => setLow(Number(e.target.value))}/></label><label>Maximum<input type="range" min={low} max={100} value={high} onChange={e => setHigh(Number(e.target.value))}/></label></fieldset>
    </div>);
}
