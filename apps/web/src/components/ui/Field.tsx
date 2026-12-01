"use client";

import { InputHTMLAttributes, TextareaHTMLAttributes, forwardRef, ReactNode } from "react";

type FieldProps = {
  label: string;
  htmlFor?: string;
  error?: string;
  helper?: string;
  className?: string;
  children?: ReactNode;
};

/** Label + control + helper/error wrapper */
export function FieldShell({ label, htmlFor, error, helper, className = "", children }: FieldProps) {
  return (
    <div className={className}>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="error-text" role="alert">
          {error}
        </p>
      ) : helper ? (
        <p className="helper">{helper}</p>
      ) : null}
    </div>
  );
}

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  helper?: string;
  containerClassName?: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, helper, id, containerClassName = "", className = "", ...rest },
  ref
) {
  const fieldId = id ?? rest.name;
  return (
    <FieldShell label={label} htmlFor={fieldId} error={error} helper={helper} className={containerClassName}>
      <input
        ref={ref}
        id={fieldId}
        className={`field ${error ? "field-error" : ""} ${className}`.trim()}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
    </FieldShell>
  );
});

type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  helper?: string;
  containerClassName?: string;
};

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, error, helper, id, containerClassName = "", className = "", ...rest },
  ref
) {
  const fieldId = id ?? rest.name;
  return (
    <FieldShell label={label} htmlFor={fieldId} error={error} helper={helper} className={containerClassName}>
      <textarea
        ref={ref}
        id={fieldId}
        className={`field min-h-[5rem] ${error ? "field-error" : ""} ${className}`.trim()}
        aria-invalid={error ? true : undefined}
        {...rest}
      />
    </FieldShell>
  );
});
