"use client";
import { useState, useEffect, useRef } from "react";
export interface StopwatchProps {
    title?: string;
    className?: string;
}
/** A start, pause, and reset stopwatch measured against elapsed time. */
export function Stopwatch({ title = "Stopwatch", className = "" }: StopwatchProps) {
    const [elapsed, setElapsed] = useState(0);
    const [running, setRunning] = useState(false);
    const accumulated = useRef(0);
    useEffect(() => {
        if (!running)
            return;
        const start = Date.now() - accumulated.current;
        const timer = window.setInterval(() => {
            accumulated.current = Date.now() - start;
            setElapsed(accumulated.current);
        }, 100);
        return () => window.clearInterval(timer);
    }, [running]);
    return (<div className={`w-full max-w-md rounded-2xl border border-white/10 bg-slate-950 p-5 text-sm leading-relaxed text-white [&_h3]:mb-3 [&_h3]:text-lg [&_label]:block [&_label]:space-y-2 [&_input]:accent-blue-400 [&_input:not([type=radio]):not([type=checkbox]):not([type=color]):not([type=range])]:w-full [&_input]:rounded-lg [&_input]:bg-slate-800 [&_input]:p-2 [&_textarea]:w-full [&_textarea]:rounded-lg [&_textarea]:bg-slate-800 [&_textarea]:p-3 [&_select]:w-full [&_select]:rounded-lg [&_select]:bg-slate-800 [&_select]:p-3 [&_button]:m-1 [&_button]:rounded-lg [&_button]:border [&_button]:border-white/20 [&_button]:px-3 [&_button]:py-2 [&_button:hover]:bg-white/10 [&_button:disabled]:opacity-40 [&_button[aria-pressed=true]]:bg-blue-400/30 [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-blue-300 ${className}`}>
      <section><h3>{title}</h3><output className="block font-mono text-3xl">{(elapsed / 1000).toFixed(1)}s</output><button type="button" onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Start'}</button><button type="button" onClick={() => { setRunning(false); setElapsed(0); accumulated.current = 0; }}>Reset</button></section>
    </div>);
}
