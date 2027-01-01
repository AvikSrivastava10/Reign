"use client";
import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import "./animated-input.css";
export interface AnimatedInputProps extends Omit<ComponentProps<"input">, "id" | "className" | "type" | "aria-invalid" | "aria-describedby"> {
  label: string;
  type?: ComponentProps<"input">["type"];
  id?: string;
  helperText?: ReactNode;
  error?: ReactNode;
  success?: ReactNode;
  leadingElement?: ReactNode;
  trailingElement?: ReactNode;
  labelMode?: "static" | "floating";
  className?: string;
  inputClassName?: string;
  labelClassName?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-describedby"?: string;
}
export const AnimatedInput = forwardRef<HTMLInputElement, AnimatedInputProps>(function AnimatedInput({ id, label, type = "text", helperText, error, success, leadingElement, trailingElement, labelMode = "static", className = "", inputClassName = "", labelClassName = "", placeholder, disabled = false, "aria-invalid": ariaInvalid, "aria-describedby": ariaDescribedBy, ...inputProps }, ref) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const helperId = `${inputId}-help`, errorId = `${inputId}-error`, successId = `${inputId}-success`;
  const describedBy = [ariaDescribedBy, helperText ? helperId : undefined, error ? errorId : undefined, !error && success ? successId : undefined].filter(Boolean).join(" ") || undefined;
  const invalid = ariaInvalid === undefined ? Boolean(error) : ariaInvalid === true || ariaInvalid === "true";
  return <div className={`reign-field ${className}`} data-invalid={invalid} data-disabled={disabled} data-label-mode={labelMode}>
    <div className="reign-field-heading"><label htmlFor={inputId} className={labelClassName}>{label}</label><span aria-hidden="true">{inputProps.required ? "REQUIRED" : type.toUpperCase()}</span></div>
    <div className="reign-field-editor">
      {leadingElement && <span aria-hidden="true" className="reign-field-leading">{leadingElement}</span>}
      <input {...inputProps} id={inputId} type={type} ref={ref} disabled={disabled} placeholder={placeholder} aria-invalid={invalid || undefined} aria-describedby={describedBy} className={`reign-field-input ${inputClassName}`} />
      {trailingElement && <span className="reign-field-trailing">{trailingElement}</span>}
      <span aria-hidden="true" className="reign-field-index"><i /><i /><i /></span>
    </div>
    {(helperText || error || success) && <div className="reign-field-guidance">
      {error && <p id={errorId} role="alert">{error}</p>}
      {helperText && <p id={helperId}>{helperText}</p>}
      {!error && success && <p id={successId}>{success}</p>}
    </div>}
  </div>;
});
AnimatedInput.displayName = "AnimatedInput";
