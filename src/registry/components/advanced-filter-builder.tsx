"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";

export type FilterFieldType = "text" | "number" | "date" | "select";
export type FilterOperator =
  | "contains"
  | "equals"
  | "not-equals"
  | "starts-with"
  | "greater-than"
  | "less-than";

export interface FilterField {
  id: string;
  label: string;
  type: FilterFieldType;
  options?: readonly { value: string; label: string }[];
}

export interface FilterCondition {
  id: string;
  field: string;
  operator: FilterOperator;
  value: string;
}

export interface FilterGroup {
  conjunction: "and" | "or";
  conditions: readonly FilterCondition[];
}

export interface AdvancedFilterBuilderProps {
  fields: readonly FilterField[];
  conditions?: readonly FilterCondition[];
  defaultConditions?: readonly FilterCondition[];
  conjunction?: "and" | "or";
  defaultConjunction?: "and" | "or";
  ariaLabel?: string;
  className?: string;
  onConditionsChange?: (conditions: FilterCondition[]) => void;
  onConjunctionChange?: (conjunction: "and" | "or") => void;
  onApply?: (group: FilterGroup) => void;
  onReset?: () => void;
}

function operatorsFor(type: FilterFieldType): FilterOperator[] {
  if (type === "text") return ["contains", "equals", "not-equals", "starts-with"];
  if (type === "select") return ["equals", "not-equals"];
  return ["equals", "not-equals", "greater-than", "less-than"];
}

const operatorLabels: Record<FilterOperator, string> = {
  contains: "contains",
  equals: "is",
  "not-equals": "is not",
  "starts-with": "starts with",
  "greater-than": "greater than",
  "less-than": "less than",
};

function createCondition(field: FilterField): FilterCondition {
  return {
    id: `filter-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    field: field.id,
    operator: operatorsFor(field.type)[0],
    value: "",
  };
}

export function AdvancedFilterBuilder({
  fields,
  conditions: controlledConditions,
  defaultConditions = [],
  conjunction: controlledConjunction,
  defaultConjunction = "and",
  ariaLabel = "Advanced filter builder",
  className = "",
  onConditionsChange,
  onConjunctionChange,
  onApply,
  onReset,
}: AdvancedFilterBuilderProps) {
  const reducedMotion = useReducedMotion();
  const [internalConditions, setInternalConditions] = useState<FilterCondition[]>(() => [...defaultConditions]);
  const [internalConjunction, setInternalConjunction] = useState<"and" | "or">(defaultConjunction);
  const [applied, setApplied] = useState(false);
  const conditions = controlledConditions ?? internalConditions;
  const conjunction = controlledConjunction ?? internalConjunction;

  function updateConditions(next: FilterCondition[]) {
    if (controlledConditions === undefined) setInternalConditions(next);
    setApplied(false);
    onConditionsChange?.(next);
  }

  function updateConjunction(next: "and" | "or") {
    if (controlledConjunction === undefined) setInternalConjunction(next);
    setApplied(false);
    onConjunctionChange?.(next);
  }

  function updateCondition(id: string, patch: Partial<FilterCondition>) {
    updateConditions(conditions.map((condition) =>
      condition.id === id ? { ...condition, ...patch } : condition,
    ));
  }

  function addCondition() {
    const firstField = fields[0];
    if (firstField) updateConditions([...conditions, createCondition(firstField)]);
  }

  function reset() {
    updateConditions([]);
    updateConjunction(defaultConjunction);
    setApplied(false);
    onReset?.();
  }

  function apply() {
    onApply?.({ conjunction, conditions: [...conditions] });
    setApplied(true);
  }

  return (
    <section aria-label={ariaLabel} className={`w-full space-y-4 rounded-xl border border-white/10 bg-white/[0.025] p-4 ${className}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="m-0 text-sm font-medium text-white">Filter conditions</p>
        <label className="flex items-center gap-2 text-xs text-white/60">
          Match
          <select
            aria-label="Condition conjunction"
            className="rounded-md border border-white/10 bg-slate-900 px-2 py-1.5 text-white focus:border-blue-400 focus:outline-none"
            onChange={(event) => updateConjunction(event.currentTarget.value as "and" | "or")}
            value={conjunction}
          >
            <option value="and">all conditions (AND)</option>
            <option value="or">any condition (OR)</option>
          </select>
        </label>
      </div>

      <div className="space-y-2">
        <AnimatePresence initial={false}>
          {conditions.map((condition) => {
            const field = fields.find((candidate) => candidate.id === condition.field) ?? fields[0];
            const operators = operatorsFor(field?.type ?? "text");
            const valueType = field?.type === "number" || field?.type === "date" ? field.type : "text";
            return (
              <motion.div
                animate={{ opacity: 1, height: "auto" }}
                className="grid gap-2 rounded-lg border border-white/10 bg-black/10 p-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
                exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                key={condition.id}
                transition={{ duration: reducedMotion ? 0 : 0.16 }}
              >
                <label className="sr-only" htmlFor={`${condition.id}-field`}>Filter field</label>
                <select
                  className="min-w-0 rounded-md border border-white/10 bg-slate-900 px-2 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
                  id={`${condition.id}-field`}
                  onChange={(event) => {
                    const nextField = fields.find((candidate) => candidate.id === event.currentTarget.value);
                    if (!nextField) return;
                    updateCondition(condition.id, {
                      field: nextField.id,
                      operator: operatorsFor(nextField.type)[0],
                      value: "",
                    });
                  }}
                  value={condition.field}
                >
                  {fields.map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
                <label className="sr-only" htmlFor={`${condition.id}-operator`}>Filter operator</label>
                <select
                  className="min-w-0 rounded-md border border-white/10 bg-slate-900 px-2 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
                  id={`${condition.id}-operator`}
                  onChange={(event) => updateCondition(condition.id, { operator: event.currentTarget.value as FilterOperator })}
                  value={operators.includes(condition.operator) ? condition.operator : operators[0]}
                >
                  {operators.map((operator) => <option key={operator} value={operator}>{operatorLabels[operator]}</option>)}
                </select>
                <label className="sr-only" htmlFor={`${condition.id}-value`}>Filter value</label>
                {field?.type === "select" ? (
                  <select
                    className="min-w-0 rounded-md border border-white/10 bg-slate-900 px-2 py-2 text-sm text-white focus:border-blue-400 focus:outline-none"
                    id={`${condition.id}-value`}
                    onChange={(event) => updateCondition(condition.id, { value: event.currentTarget.value })}
                    value={condition.value}
                  >
                    <option value="">Choose a value</option>
                    {(field.options ?? []).map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ) : (
                  <input
                    className="min-w-0 rounded-md border border-white/10 bg-slate-900 px-2 py-2 text-sm text-white placeholder:text-white/40 focus:border-blue-400 focus:outline-none"
                    id={`${condition.id}-value`}
                    onChange={(event) => updateCondition(condition.id, { value: event.currentTarget.value })}
                    placeholder="Value"
                    type={valueType}
                    value={condition.value}
                  />
                )}
                <button
                  aria-label={`Remove ${field?.label ?? "filter"} condition`}
                  className="min-h-9 rounded-md px-2 text-white/50 hover:bg-white/[0.06] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400"
                  onClick={() => updateConditions(conditions.filter((item) => item.id !== condition.id))}
                  type="button"
                >
                  Remove
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {conditions.length === 0 && (
          <p className="m-0 rounded-lg border border-dashed border-white/10 p-4 text-center text-sm text-white/45">No filters yet. Add a condition to begin.</p>
        )}
      </div>

      <div className="flex flex-wrap justify-between gap-2">
        <button
          className="rounded-md border border-white/10 px-3 py-2 text-sm text-white/75 hover:bg-white/[0.05] focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400 disabled:opacity-40"
          disabled={fields.length === 0}
          onClick={addCondition}
          type="button"
        >
          Add condition
        </button>
        <div className="flex gap-2">
          <button className="rounded-md px-3 py-2 text-sm text-white/55 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-400" onClick={reset} type="button">Reset</button>
          <button
            className="rounded-md bg-blue-400 px-3 py-2 text-sm font-medium text-slate-950 hover:bg-blue-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300"
            onClick={apply}
            type="button"
          >
            Apply filters
          </button>
        </div>
      </div>
      <p aria-live="polite" className="sr-only" role="status">{applied ? "Filters applied." : ""}</p>
    </section>
  );
}
