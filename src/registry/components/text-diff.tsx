"use client";
export interface TextDiffProps {
    title?: string;
    className?: string;
    before?: string;
    after?: string;
}
/** A line-by-line comparison of two text values. */
export function TextDiff({ title = "Text Diff", className = "", before = "Plan\nBuild\nReview", after = "Plan\nBuild\nShip" }: TextDiffProps) {
    const left = before.split("\n");
    const right = after.split("\n");
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><ol>{Array.from({ length: Math.max(left.length, right.length) }, (_, i) => <li className="border-b border-white/10 py-2" key={i}>{left[i] === right[i] ? <span>{left[i]}</span> : <><del className="block text-red-300">{left[i] ?? '(no line)'}</del><ins className="block text-emerald-300">{right[i] ?? '(no line)'}</ins></>}</li>)}</ol></section>
    </div>);
}
