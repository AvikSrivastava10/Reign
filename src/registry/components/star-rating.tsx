"use client";
import { useState, useId } from "react";
export interface StarRatingProps {
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    title?: string;
    className?: string;
}
/** A native radio rating with five clearly labeled choices. */
export function StarRating({ title = "Star Rating", defaultValue = 3, onValueChange, className = "" }: StarRatingProps) {
    const [rating, updateValue] = useState<number>(defaultValue);
    function setRating(next: number) { updateValue(next); onValueChange?.(next); }
    const id = useId();
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <fieldset><legend>{title}</legend><div className="flex gap-3">{[1, 2, 3, 4, 5].map(n => <label key={n}><input className="sr-only peer" type="radio" name={id} checked={rating === n} onChange={() => setRating(n)}/><span className="peer-focus-visible:outline peer-focus-visible:outline-2" aria-hidden="true">{n <= rating ? '★' : '☆'}</span><span className="sr-only">{n} stars</span></label>)}</div></fieldset>
    </div>);
}
