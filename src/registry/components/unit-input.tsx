"use client";
import { useState } from "react";
export interface UnitInputProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** A numeric amount paired with a selectable measurement unit. */
export function UnitInput({ title = "Unit Input", defaultValue = "px", onValueChange, className = "" }: UnitInputProps) {
    const [unit, updateValue] = useState<string>(defaultValue);
    function setUnit(next: string) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="flex gap-2"><input aria-label="Amount" type="number" min={0} defaultValue={16}/><select aria-label="Unit" value={unit} onChange={e => setUnit(e.target.value)}>{['px', 'rem', '%'].map(x => <option key={x}>{x}</option>)}</select></div></fieldset>
    </div>);
}
