"use client";
import { useId, useRef, useLayoutEffect, type ComponentProps } from "react";
export interface AutoGrowTextareaProps extends Omit<ComponentProps<"textarea">, "title"> {
    title?: string;
    className?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
}
/** A text area that grows with its content while retaining a maximum height. */
export function AutoGrowTextarea({ title = "Auto Grow Textarea", className = "", id, value, defaultValue = "", onChange, onValueChange, ...props }: AutoGrowTextareaProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const field = useRef<HTMLTextAreaElement>(null);
    function resize() { if (field.current) {
        field.current.style.height = "auto";
        field.current.style.height = Math.min(320, field.current.scrollHeight) + "px";
    } }
    useLayoutEffect(resize, [value, defaultValue]);
    return (<div className={`w-full max-w-md space-y-3 rounded-xl border border-white/10 bg-slate-950 p-5 text-sm text-white ${className}`}>
      <label className="block" htmlFor={inputId}>{title}</label>
      <textarea {...props} id={inputId} className="block w-full rounded-lg border border-white/20 bg-slate-900 p-3 focus-visible:outline-2 focus-visible:outline-blue-300" ref={field} value={value} defaultValue={value === undefined ? defaultValue : undefined} rows={props.rows ?? 2} onChange={e => { resize(); onChange?.(e); onValueChange?.(e.currentTarget.value); }} />
    </div>);
}
