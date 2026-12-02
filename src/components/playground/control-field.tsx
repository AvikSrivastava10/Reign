"use client";

import { parseJsonControlValue, type PlaygroundControl, type PlaygroundValue } from "@/lib/registry-schema";

interface ControlFieldProps {
  control: PlaygroundControl;
  value: PlaygroundValue;
  onChange: (value: PlaygroundValue) => void;
}

function displayNumber(value: number): string {
  return String(Number(value.toFixed(3)));
}

export function ControlField({ control, value, onChange }: ControlFieldProps) {
  const controlId = `playground-${control.name}`;
  const descriptionId = `${controlId}-description`;
  const invalidJson = control.type === "json"
    && parseJsonControlValue(String(value), control.format) === null;

  return (
    <div className="playground-control">
      <div className="playground-control-heading">
        <label htmlFor={controlId}>{control.label}</label>
        {control.description && (
          <span className="control-help" id={descriptionId}>{control.description}</span>
        )}
      </div>

      {control.type === "text" && (
        control.multiline ? (
          <textarea
            aria-describedby={control.description ? descriptionId : undefined}
            className="control-input control-textarea"
            id={controlId}
            maxLength={control.maxLength}
            onChange={(event) => onChange(event.currentTarget.value)}
            placeholder={control.placeholder}
            value={String(value)}
          />
        ) : (
          <input
            aria-describedby={control.description ? descriptionId : undefined}
            className="control-input"
            id={controlId}
            maxLength={control.maxLength}
            onChange={(event) => onChange(event.currentTarget.value)}
            placeholder={control.placeholder}
            type="text"
            value={String(value)}
          />
        )
      )}

      {control.type === "json" && (
        <>
          <textarea
            aria-describedby={invalidJson
              ? [control.description ? descriptionId : "", `${controlId}-error`].filter(Boolean).join(" ")
              : control.description ? descriptionId : undefined}
            aria-invalid={invalidJson || undefined}
            className="control-input control-textarea"
            id={controlId}
            maxLength={control.maxLength}
            onChange={(event) => onChange(event.currentTarget.value)}
            spellCheck={false}
            value={String(value)}
          />
          {invalidJson && (
            <span className="control-help" id={`${controlId}-error`} role="alert">
              Enter a JSON array matching the described data shape. The preview and snippet use the default data until this is valid.
            </span>
          )}
        </>
      )}

      {(control.type === "number" || control.type === "slider") && (
        <div className={`numeric-control ${control.type === "slider" ? "numeric-control-slider" : ""}`}>
          <input
            aria-describedby={control.description ? descriptionId : undefined}
            className={control.type === "slider" ? "control-range" : "control-input"}
            id={controlId}
            max={control.max}
            min={control.min}
            onChange={(event) => {
              const nextValue = Number(event.currentTarget.value);
              if (Number.isFinite(nextValue)) onChange(nextValue);
            }}
            step={control.step}
            type={control.type === "slider" ? "range" : "number"}
            value={Number(value)}
          />
          <output htmlFor={controlId}>{displayNumber(Number(value))}</output>
        </div>
      )}

      {control.type === "color" && (
        <div className="color-control">
          <input
            aria-describedby={control.description ? descriptionId : undefined}
            aria-label={control.label}
            id={controlId}
            onChange={(event) => onChange(event.currentTarget.value)}
            type="color"
            value={String(value)}
          />
          <code>{String(value).toUpperCase()}</code>
        </div>
      )}

      {control.type === "toggle" && (
        <button
          aria-checked={Boolean(value)}
          aria-describedby={control.description ? descriptionId : undefined}
          className={`control-switch ${value ? "control-switch-on" : ""}`}
          id={controlId}
          onClick={() => onChange(!Boolean(value))}
          role="switch"
          type="button"
        >
          <span aria-hidden="true" />
          <span>{value ? "On" : "Off"}</span>
        </button>
      )}

      {control.type === "select" && (
        <select
          aria-describedby={control.description ? descriptionId : undefined}
          className="control-input control-select"
          id={controlId}
          onChange={(event) => onChange(event.currentTarget.value)}
          value={String(value)}
        >
          {control.options.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      )}

      {control.type === "segmented" && (
        <div
          aria-describedby={control.description ? descriptionId : undefined}
          aria-label={control.label}
          className="control-segmented"
          role="group"
        >
          {control.options.map((option) => (
            <button
              aria-pressed={value === option.value}
              key={option.value}
              onClick={() => onChange(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
