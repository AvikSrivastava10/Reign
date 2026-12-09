"use client";
export interface SpacingScaleProps {
    title?: string;
    className?: string;
    values?: readonly number[];
}
/** A visual ruler for a caller-supplied spacing system. */
export function SpacingScale({ title = "Spacing Scale", className = "", values = [4, 8, 12, 16, 24, 32, 48] }: SpacingScaleProps) {
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <figure><figcaption>{title}</figcaption><ul>{values.filter(Number.isFinite).map((value, i) => <li className="flex items-center gap-3 py-1" key={i}><code className="w-12">{value}px</code><span aria-hidden="true" className="h-3 rounded bg-blue-400" style={{ width: Math.max(0, Math.min(240, value)) }}/></li>)}</ul></figure>
    </div>);
}
