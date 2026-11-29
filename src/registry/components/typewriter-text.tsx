"use client";

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

export interface TypewriterTextProps {
  text: string;
  className?: string;
  speed?: number;
  cursor?: boolean;
}

export function TypewriterText({
  text,
  className = "",
  speed = 34,
  cursor = true,
}: TypewriterTextProps) {
  const reduceMotion = useReducedMotion();
  const sequence = `${text}\u0000${speed}\u0000${Boolean(reduceMotion)}`;
  const [progress, setProgress] = useState({ sequence: "", count: 0 });
  const visibleCount = progress.sequence === sequence ? progress.count : 0;

  useEffect(() => {
    if (reduceMotion || text.length === 0) return;
    let count = 0;
    const timer = window.setInterval(() => {
      count += 1;
      setProgress({ sequence, count });
      if (count >= text.length) window.clearInterval(timer);
    }, Math.max(12, speed));

    return () => window.clearInterval(timer);
  }, [reduceMotion, sequence, speed, text]);

  return (
    <span className={className}>
      <span aria-hidden="true">{reduceMotion ? text : text.slice(0, Math.min(visibleCount, text.length))}</span>
      {cursor && (
        <motion.span
          aria-hidden="true"
          animate={reduceMotion ? undefined : { opacity: [1, 0, 1] }}
          className="ml-1 inline-block h-[1em] w-0.5 translate-y-0.5 bg-current"
          transition={{ duration: 0.9, repeat: Infinity, ease: "linear" }}
        />
      )}
      <span className="sr-only">{text}</span>
    </span>
  );
}
