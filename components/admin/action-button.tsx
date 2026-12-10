"use client";

import { useFormState, useFormStatus } from "react-dom";
import type { FormState } from "@/lib/auth/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Action = (state: FormState, formData: FormData) => Promise<FormState>;

function Submit({
  children,
  confirm,
  variant,
  size,
  className,
  title,
}: {
  children: React.ReactNode;
  confirm?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "icon";
  className?: string;
  title?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      className={className}
      isLoading={pending}
      title={title}
      aria-label={title}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
    >
      {children}
    </Button>
  );
}

/**
 * A one-click admin action (publish, delete, move up...). Hidden values are
 * sent with the click; an error from the server is shown next to the button.
 */
export function ActionButton({
  action,
  values,
  children,
  confirm,
  variant = "outline",
  size = "sm",
  className,
  title,
}: {
  action: Action;
  values: Record<string, string>;
  children: React.ReactNode;
  confirm?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "icon";
  className?: string;
  title?: string;
}) {
  const [state, formAction] = useFormState(action, {});
  return (
    <form action={formAction} className={cn("inline-flex flex-col items-start", className)}>
      {Object.entries(values).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <Submit confirm={confirm} variant={variant} size={size} title={title}>
        {children}
      </Submit>
      {(state.error || state.success) && (
        <span
          role={state.error ? "alert" : "status"}
          className={cn(
            "mt-1 max-w-xs text-xs",
            state.error ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"
          )}
        >
          {state.error ?? state.success}
        </span>
      )}
    </form>
  );
}
