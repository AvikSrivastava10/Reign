"use client";

import { TextReveal } from "@/registry/components/text-reveal";

export function TextRevealPreview() {
  return (
    <TextReveal
      className="max-w-sm text-center text-xl font-medium leading-relaxed tracking-tight text-white"
      text="A little motion can make the whole interface feel alive."
    />
  );
}
