"use client";
export interface LeaderboardProps {
    entries?: readonly (readonly [
        string,
        number
    ])[];
    title?: string;
    className?: string;
}
/** A ranked list with aligned score values. */
export function Leaderboard({ title = "Leaderboard", entries = [['Alex', 980], ['Casey', 860], ['Jordan', 740]], className = "" }: LeaderboardProps) {
    return (<div className={`w-full max-w-md rounded-xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color])]:w-full [&_input]:accent-blue-400 [&_textarea]:w-full [&_input]:rounded [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:bg-slate-800 [&_textarea]:p-2 [&_select]:bg-slate-800 [&_button]:rounded [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button]:transition-colors [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><ol>{entries.map(([name, score], i) => <li className="flex justify-between gap-5 py-2" key={name}><span>{i + 1}. {name}</span><span>{score} pts</span></li>)}</ol></section>
    </div>);
}
