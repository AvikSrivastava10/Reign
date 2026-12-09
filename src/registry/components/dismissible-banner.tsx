"use client";
import { useState } from "react";
export interface DismissibleBannerProps {
    defaultValue?: boolean;
    onValueChange?: (value: boolean) => void;
    title?: string;
    className?: string;
}
/** A dismissible informational banner with a restore action. */
export function DismissibleBanner({ title = "Dismissible Banner", defaultValue = true, onValueChange, className = "" }: DismissibleBannerProps) {
    const [visible, updateValue] = useState<boolean>(defaultValue);
    function setVisible(next: boolean) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div>{visible ? <div role="status"><p>{title}</p><button type="button" onClick={() => setVisible(false)}>Dismiss notice</button></div> : <button type="button" onClick={() => setVisible(true)}>Show notice</button>}</div>
    </div>);
}
