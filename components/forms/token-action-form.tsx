"use client";

import { useFormState } from "react-dom";
import type { FormState } from "@/lib/auth/actions";
import { FormMessage, SubmitButton } from "@/components/forms/form-fields";

/** One button that sends a token to a server action (confirm, unsubscribe). */
export function TokenActionForm({
  action,
  token,
  label,
  pendingText,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  token: string;
  label: string;
  pendingText: string;
}) {
  const [state, formAction] = useFormState(action, {});
  if (state.success) return <FormMessage success={state.success} />;
  return (
    <form action={formAction} className="space-y-4">
      <FormMessage error={state.error} />
      <input type="hidden" name="token" value={token} />
      <SubmitButton pendingText={pendingText}>{label}</SubmitButton>
    </form>
  );
}
