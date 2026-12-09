"use client";
import { useState } from "react";
export interface FileSizeMeterProps {
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    title?: string;
    className?: string;
}
/** A semantic storage meter with adjustable usage. */
export function FileSizeMeter({ title = "File Size Meter", defaultValue = 64, onValueChange, className = "" }: FileSizeMeterProps) {
    const [used, updateValue] = useState<number>(defaultValue);
    function setUsed(next: number) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <label>{title}<meter className="block w-full" min={0} max={100} low={25} high={85} optimum={10} value={used}>{used}%</meter><input aria-label="Storage used" type="range" value={used} onChange={e => setUsed(Number(e.target.value))}/><output>{used} GB of 100 GB</output></label>
    </div>);
}
