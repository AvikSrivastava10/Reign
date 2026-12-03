"use client";

import { AnimatedSelect } from "./animated-select";
import type { AnimatedSelectProps } from "./animated-select";

export interface SearchableSelectProps extends Omit<AnimatedSelectProps, "searchable"> {
  searchPlaceholder?: string;
  emptyMessage?: string;
}

export function SearchableSelect({ searchPlaceholder, emptyMessage, ...props }: SearchableSelectProps) {
  return (
    <AnimatedSelect
      {...props}
      emptyMessage={emptyMessage}
      searchable
      searchPlaceholder={searchPlaceholder}
    />
  );
}
