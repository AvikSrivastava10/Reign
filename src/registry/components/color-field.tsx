"use client";
import { useState } from "react";
export interface ColorFieldProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** A native color picker with an editable hex value. */
export function ColorField({ title = "Color Field", defaultValue = "#60a5fa", onValueChange, className = "" }: ColorFieldProps) {
    const [color, updateValue] = useState<string>(defaultValue);
    function setColor(next: string) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <label className="flex items-center gap-3">{title}<input type="color" value={color} onChange={e => setColor(e.target.value)}/><output>{color}</output></label>
    </div>);
}
