"use client";
import "./animated-stepper.css";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface AnimatedStep {
  id: string;
  title: string;
  description?: string;
}

export interface AnimatedStepperProps {
  steps: readonly AnimatedStep[];
  currentStep?: number;
  defaultStep?: number;
  orientation?: "horizontal" | "vertical";
  allowStepClick?: boolean;
  nextLabel?: string;
  previousLabel?: string;
  completeLabel?: string;
  className?: string;
  canProceed?: (currentStep: number, nextStep: number) => boolean;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
}

export function AnimatedStepper({
  steps,
  currentStep,
  defaultStep = 0,
  orientation = "horizontal",
  allowStepClick = true,
  nextLabel = "Continue",
  previousLabel = "Back",
  completeLabel = "Finish",
  className = "",
  canProceed,
  onStepChange,
  onComplete,
}: AnimatedStepperProps) {
  const reducedMotion = useReducedMotion();
  const [internalStep, setInternalStep] = useState(defaultStep);
  const activeStep = Math.max(0, Math.min(steps.length - 1, currentStep ?? internalStep));
  const activeItem = steps[activeStep];
  const isVertical = orientation === "vertical";

  function goToStep(nextStep: number) {
    if (nextStep < 0 || nextStep >= steps.length || nextStep === activeStep) return;
    if (nextStep > activeStep && canProceed?.(activeStep, nextStep) === false) return;
    if (currentStep === undefined) setInternalStep(nextStep);
    onStepChange?.(nextStep);
  }

  return (
    <section aria-label="Progress" className={`reign-step-passport w-full max-w-2xl space-y-6 ${className}`}>
      <ol className={`flex ${isVertical ? "flex-col gap-3" : "items-start"} `} aria-label="Steps">
        {steps.map((step, index) => {
          const completed = index < activeStep;
          const current = index === activeStep;
          return (
            <li data-step-state={current ? "current" : completed ? "complete" : "upcoming"} className={`${isVertical ? "w-full" : "min-w-0 flex-1"} relative`} key={step.id}>
              {!isVertical && index < steps.length - 1 && (
                <span aria-hidden="true" className="absolute left-[calc(50%+18px)] right-[-50%] top-4 h-px bg-white/10">
                  <motion.span
                    animate={{ scaleX: completed ? 1 : 0 }}
                    className="block h-full origin-left bg-blue-400"
                    initial={false}
                    transition={{ duration: reducedMotion ? 0 : 0.25 }}
                  />
                </span>
              )}
              <button
                aria-current={current ? "step" : undefined}
                className={`relative z-10 flex min-w-0 items-center gap-3 rounded-xl text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 ${isVertical ? "w-full p-2" : "flex-col px-2"}`}
                disabled={!allowStepClick || index > activeStep}
                onClick={() => goToStep(index)}
                type="button"
              >
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-colors ${completed || current ? "border-blue-400 bg-blue-400 text-slate-950" : "border-white/15 bg-white/[0.04] text-white/50"}`}>
                  {completed ? <span aria-hidden="true">✓</span> : index + 1}
                </span>
                <span className={`min-w-0 text-xs ${current ? "text-white" : "text-white/55"} ${isVertical ? "" : "text-center"}`}>
                  <span className="block truncate font-medium">{step.title}</span>
                  {isVertical && step.description && <span className="mt-0.5 block text-white/40">{step.description}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {activeItem && (
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          aria-live="polite"
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-5"
          initial={reducedMotion ? false : { opacity: 0, y: 5 }}
          key={activeItem.id}
          transition={{ duration: reducedMotion ? 0 : 0.18 }}
        >
          <p className="text-xs font-medium uppercase tracking-wide text-blue-300">Step {activeStep + 1} of {steps.length}</p>
          <h3 className="mt-2 text-lg font-semibold text-white">{activeItem.title}</h3>
          {activeItem.description && <p className="mt-1 text-sm leading-relaxed text-white/55">{activeItem.description}</p>}
        </motion.div>
      )}

      <div className="flex justify-between gap-3">
        <button
          className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/70 hover:bg-white/[0.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:cursor-not-allowed disabled:opacity-35"
          disabled={activeStep <= 0}
          onClick={() => goToStep(activeStep - 1)}
          type="button"
        >
          {previousLabel}
        </button>
        {activeStep === steps.length - 1 ? (
          <button
            className="rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-200"
            onClick={() => {
              if (canProceed?.(activeStep, activeStep + 1) !== false) onComplete?.();
            }}
            type="button"
          >
            {completeLabel}
          </button>
        ) : (
          <button
            className="rounded-xl bg-blue-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-200 disabled:opacity-40"
            disabled={steps.length === 0 || canProceed?.(activeStep, activeStep + 1) === false}
            onClick={() => goToStep(activeStep + 1)}
            type="button"
          >
            {nextLabel}
          </button>
        )}
      </div>
    </section>
  );
}
