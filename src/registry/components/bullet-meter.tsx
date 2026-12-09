"use client";
export interface BulletMeterProps {
    title?: string;
    className?: string;
}
/** A native progress measurement paired with an explicit target. */
export function BulletMeter({ title = "Bullet Meter", className = "" }: BulletMeterProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><label>Revenue: $72,000<progress className="block w-full" max={100000} value={72000}>72%</progress></label><p>Target: $80,000 · Capacity: $100,000</p></section>
    </div>);
}
