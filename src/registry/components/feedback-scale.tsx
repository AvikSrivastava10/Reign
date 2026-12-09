"use client";
import { useState, useId } from "react";
export interface FeedbackScaleProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** A five-point native radio feedback scale. */
export function FeedbackScale({ title = "Feedback Scale", defaultValue = "", onValueChange, className = "" }: FeedbackScaleProps) {
    const [value, updateValue] = useState<string>(defaultValue);
    function setValue(next: string) { updateValue(next); onValueChange?.(next); }
    const id = useId();
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="flex flex-wrap gap-3">{['Very poor', 'Poor', 'Neutral', 'Good', 'Excellent'].map(x => <label key={x}><input type="radio" name={id} checked={value === x} onChange={() => setValue(x)}/> {x}</label>)}</div></fieldset>
    </div>);
}
