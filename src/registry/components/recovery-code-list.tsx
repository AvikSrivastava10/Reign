"use client";
export interface RecoveryCodeListProps {
    title?: string;
    className?: string;
    codes?: readonly string[];
}
/** A selectable list of consumer-supplied recovery codes. */
export function RecoveryCodeList({ title = "Recovery Code List", className = "", codes = ["ABCD-1234", "EFGH-5678", "IJKL-9012"] }: RecoveryCodeListProps) {
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><p>Store these codes in a safe place.</p><ul className="grid grid-cols-2 gap-2">{codes.map(code => <li key={code}><code className="select-all">{code}</code></li>)}</ul></section>
    </div>);
}
