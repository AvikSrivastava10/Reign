"use client";
export interface PricingCardProps {
    title?: string;
    className?: string;
    onAction?: () => void;
}
/** A pricing plan card with a consumer-owned selection action. */
export function PricingCard({ title = "Pricing Card", className = "", onAction }: PricingCardProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <article><h3>{title}</h3><p className="text-3xl">$19 <span className="text-sm">/ month</span></p><ul><li>Unlimited projects</li><li>Team collaboration</li><li>Version history</li></ul>{onAction && <button type="button" onClick={onAction}>Choose plan</button>}</article>
    </div>);
}
