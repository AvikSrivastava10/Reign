"use client";

import { motion, useReducedMotion } from "motion/react";
import type { HTMLAttributes, ReactNode } from "react";
import { useId, useState } from "react";

export interface AnimatedAccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}

export function AnimatedAccordion({
  title,
  children,
  defaultOpen = false,
  className = "",
  ...props
}: AnimatedAccordionProps) {
  const reduceMotion = useReducedMotion();
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div {...props} className={`w-full max-w-xl overflow-hidden rounded-xl border border-white/10 bg-slate-950 ${className}`}>
      <h3 className="m-0">
        <button
          aria-controls={`${id}-panel`}
          aria-expanded={open}
          className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm font-medium text-white hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lime-300"
          id={`${id}-trigger`}
          onClick={() => setOpen((current) => !current)}
          type="button"
        >
          {title}
          <motion.span
            aria-hidden="true"
            animate={{ rotate: open ? 225 : 45 }}
            className="h-2 w-2 border-b border-r border-lime-300"
            transition={{ duration: reduceMotion ? 0 : 0.18 }}
          />
        </button>
      </h3>
      <motion.div
        aria-hidden={!open}
        aria-labelledby={`${id}-trigger`}
        className="grid"
        id={`${id}-panel`}
        inert={!open}
        role="region"
        initial={false}
        animate={{ gridTemplateRows: open ? "1fr" : "0fr" }}
        transition={{ duration: reduceMotion ? 0 : 0.24, ease: "easeInOut" }}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="border-t border-white/10 px-5 py-4 text-sm leading-relaxed text-slate-300">{children}</div>
        </div>
      </motion.div>
    </div>
  );
}
