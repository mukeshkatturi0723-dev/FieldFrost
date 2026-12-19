"use client";

import { cn } from "@/lib/utils";

interface FieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}

export function Field({
  label,
  htmlFor,
  required,
  optional,
  error,
  hint,
  className,
  children,
}: FieldProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="text-sm font-semibold text-navy-900"
        >
          {label}
          {required && <span className="ml-0.5 text-red-600">*</span>}
        </label>
        {optional && (
          <span className="text-[11px] font-medium text-slate-400">Optional</span>
        )}
      </div>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

const BASE_INPUT_CLASSES =
  "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-navy-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2";

export function TextInput({
  error,
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { error?: boolean }) {
  return (
    <input
      {...props}
      aria-invalid={error ? "true" : undefined}
      className={cn(
        BASE_INPUT_CLASSES,
        error
          ? "border-red-400 focus:border-red-500 focus:ring-red-100"
          : "border-slate-300 focus:border-electric-600 focus:ring-electric-100",
        className
      )}
    />
  );
}

export function TextArea({
  error,
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement> & { error?: boolean }) {
  return (
    <textarea
      {...props}
      aria-invalid={error ? "true" : undefined}
      className={cn(
        BASE_INPUT_CLASSES,
        "min-h-[96px] resize-y leading-relaxed",
        error
          ? "border-red-400 focus:border-red-500 focus:ring-red-100"
          : "border-slate-300 focus:border-electric-600 focus:ring-electric-100",
        className
      )}
    />
  );
}

export function SelectInput({
  error,
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & { error?: boolean }) {
  return (
    <select
      {...props}
      aria-invalid={error ? "true" : undefined}
      className={cn(
        BASE_INPUT_CLASSES,
        error
          ? "border-red-400 focus:border-red-500 focus:ring-red-100"
          : "border-slate-300 focus:border-electric-600 focus:ring-electric-100",
        className
      )}
    >
      {children}
    </select>
  );
}
