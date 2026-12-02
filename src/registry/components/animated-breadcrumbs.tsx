"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";

export interface AnimatedBreadcrumbItem {
  label: string;
  href?: string;
}

export interface AnimatedBreadcrumbsProps extends Omit<ComponentProps<"nav">, "children"> {
  items: readonly AnimatedBreadcrumbItem[];
  separator?: ReactNode;
  tone?: "dark" | "light";
}

export function AnimatedBreadcrumbs({
  items,
  separator = "/",
  tone = "dark",
  className = "",
  "aria-label": ariaLabel = "Breadcrumb",
  ...navProps
}: AnimatedBreadcrumbsProps) {
  const reduceMotion = useReducedMotion();

  return (
    <nav {...navProps} aria-label={ariaLabel} className={className}>
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-sm">
        {items.map((item, index) => {
          const current = index === items.length - 1;
          return (
            <motion.li
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2"
              initial={{ opacity: 0, y: reduceMotion ? 0 : 4 }}
              key={`${item.href ?? ""}:${item.label}:${index}`}
              transition={{ duration: reduceMotion ? 0 : 0.2, delay: reduceMotion ? 0 : index * 0.035 }}
            >
              {index > 0 && (
                <span aria-hidden="true" className={`select-none ${tone === "light" ? "text-slate-400" : "text-white/30"}`}>{separator}</span>
              )}
              {current ? (
                <span aria-current="page" className={`font-medium ${tone === "light" ? "text-slate-950" : "text-white"}`}>{item.label}</span>
              ) : item.href ? (
                <a className={`transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 ${tone === "light" ? "text-slate-600 hover:text-slate-950" : "text-white/55 hover:text-white"}`} href={item.href}>
                  {item.label}
                </a>
              ) : (
                <span className={tone === "light" ? "text-slate-600" : "text-white/55"}>{item.label}</span>
              )}
            </motion.li>
          );
        })}
      </ol>
    </nav>
  );
}
