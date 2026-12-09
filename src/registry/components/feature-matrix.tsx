"use client";
export interface FeatureMatrixProps {
    title?: string;
    className?: string;
    features?: readonly {
        name: string;
        basic: boolean;
        pro: boolean;
    }[];
}
/** A semantic comparison table of plan capabilities. */
export function FeatureMatrix({ title = "Feature Matrix", className = "", features = [{ name: "Projects", basic: true, pro: true }, { name: "Team analytics", basic: false, pro: true }] }: FeatureMatrixProps) {
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div className="overflow-auto"><table className="w-full text-left"><caption>{title}</caption><thead><tr><th scope="col">Feature</th><th scope="col">Basic</th><th scope="col">Pro</th></tr></thead><tbody>{features.map(f => <tr key={f.name}><th scope="row">{f.name}</th><td>{f.basic ? 'Included' : 'Not included'}</td><td>{f.pro ? 'Included' : 'Not included'}</td></tr>)}</tbody></table></div>
    </div>);
}
