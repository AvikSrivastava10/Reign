"use client";
export interface AvatarGroupProps {
    names?: readonly string[];
    title?: string;
    className?: string;
}
/** A compact, overlapping group of labeled initials avatars. */
export function AvatarGroup({ title = "Avatar Group", names = ['Alex Morgan', 'Casey Chen', 'Jordan Lee'], className = "" }: AvatarGroupProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <div><p>{title}</p><ul className="flex -space-x-2">{names.map(name => <li key={name} role="img" aria-label={name} className="grid size-12 place-items-center rounded-full border-2 border-slate-950 bg-slate-700">{name.split(' ').map(x => x[0]).join('')}</li>)}</ul></div>
    </div>);
}
