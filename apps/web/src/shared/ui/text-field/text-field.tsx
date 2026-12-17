import { useId } from "react";

import { cn } from "@/shared/lib";
import type { TextFieldProps } from "@/shared/ui/text-field/text-field.types.js";

/**
 * Material 3 outlined text field — 56dp height, outline / primary focus.
 */
export function TextField({
  label,
  supportingText,
  errorText,
  className,
  id,
  placeholder,
  "aria-describedby": externalDescription,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  let describedBy: string | undefined;
  if (errorText) {
    describedBy = `${fieldId}-error`;
  } else if (supportingText) {
    describedBy = `${fieldId}-support`;
  }

  return (
    <label className="flex w-full flex-col gap-1">
      <span className={"field-label"}>{label}</span>
      <input
        placeholder={placeholder || (props.type === "search" ? label : undefined)}
        id={fieldId}
        aria-invalid={Boolean(errorText)}
        aria-describedby={[externalDescription, describedBy].filter(Boolean).join(" ") || undefined}
        className={cn(
          "field-control",
          errorText
            ? "border-error focus:border-error focus:shadow-[inset_0_0_0_1px_var(--md-sys-color-error)]"
            : "border-outline-variant focus:border-primary focus:shadow-[inset_0_0_0_1px_var(--md-sys-color-primary)]",
          className,
        )}
        {...props}
      />
      {errorText && (
        <span id={`${fieldId}-error`} className="md-body-medium px-1 text-error">
          {errorText}
        </span>
      )}
      {!errorText && supportingText && (
        <span id={`${fieldId}-support`} className={"field-label"}>
          {supportingText}
        </span>
      )}
    </label>
  );
}
