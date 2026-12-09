"use client";
import { useState } from "react";
export interface NumberStepperProps {
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    title?: string;
    className?: string;
}
/** A bounded quantity control with increment and decrement actions. */
export function NumberStepper({ title = "Number Stepper", defaultValue = 1, onValueChange, className = "" }: NumberStepperProps) {
    const [value, updateValue] = useState<number>(Number.isFinite(defaultValue) ? Math.max(0, Math.min(99, Math.floor(defaultValue))) : 1);
    function setValue(next: number) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="flex items-center gap-4"><button type="button" disabled={value <= 0} onClick={() => setValue(value - 1)} aria-label="Decrease quantity">−</button><output aria-live="polite">{value}</output><button type="button" disabled={value >= 99} onClick={() => setValue(value + 1)} aria-label="Increase quantity">+</button></div></fieldset>
    </div>);
}
