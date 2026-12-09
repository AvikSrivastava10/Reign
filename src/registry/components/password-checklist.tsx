"use client";
import { useState } from "react";
export interface PasswordChecklistProps {
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    title?: string;
    className?: string;
}
/** Live password requirement checks without claiming strength guarantees. */
export function PasswordChecklist({ title = "Password Checklist", defaultValue = "", onValueChange, className = "" }: PasswordChecklistProps) {
    const [password, updateValue] = useState<string>(defaultValue);
    function setPassword(next: string) { updateValue(next); onValueChange?.(next); }
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><label>{title}<input type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)}/></label><ul aria-live="polite">{[[password.length >= 12, 'At least 12 characters'], [/[0-9]/.test(password), 'Includes a number'], [/[^a-zA-Z0-9]/.test(password), 'Includes a symbol']].map(([ok, label]) => <li key={String(label)}>{ok ? '✓' : '○'} {label}</li>)}</ul></div>
    </div>);
}
