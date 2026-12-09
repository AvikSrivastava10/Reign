"use client";
export interface ElevationStackProps {
    title?: string;
    className?: string;
    labels?: readonly string[];
}
/** A set of surfaces demonstrating shadow depth. */
export function ElevationStack({ title = "Elevation Stack", className = "", labels = ["Resting", "Raised", "Floating"] }: ElevationStackProps) {
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><div className="space-y-4">{labels.map((label, i) => <div className="rounded-xl border border-white/10 bg-slate-800 p-4" key={label} style={{ boxShadow: '0 ' + (i + 1) * 4 + 'px ' + (i + 1) * 12 + 'px #0008' }}>{label}</div>)}</div></section>
    </div>);
}
