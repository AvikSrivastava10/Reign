"use client";
export interface StatusBadgeProps {
    title?: string;
    className?: string;
}
/** A textual status badge with an independent decorative indicator. */
export function StatusBadge({ title = "Status Badge", className = "" }: StatusBadgeProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 px-3 py-1"><span aria-hidden="true" className="size-2 rounded-full bg-emerald-400"/>{title}</span>
    </div>);
}
