"use client";

import { ArrowUpRight, Sparkles } from "lucide-react";
import { GlowCard } from "@/registry/components/glow-card";

export function GlowCardPreview() {
  return (
    <GlowCard className="w-full max-w-sm">
      <div className="p-6">
        <div className="mb-9 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-[#c6ff7a]">
          <Sparkles aria-hidden="true" size={17} strokeWidth={1.7} />
        </div>
        <div className="flex items-end justify-between gap-5">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
              Surface / 01
            </p>
            <h3 className="text-lg font-medium tracking-tight text-white">Light finds its edge.</h3>
          </div>
          <ArrowUpRight aria-hidden="true" className="mb-1 text-[#c6ff7a]" size={17} />
        </div>
      </div>
    </GlowCard>
  );
}
