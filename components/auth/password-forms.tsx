"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { requestPasswordReset, resetPassword } from "@/lib/auth/actions";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-fields";

export function ForgotPasswordForm() {
  const [state, action] = useFormState(requestPasswordReset, {});

  if (state.success) {
    return (
      <div className="space-y-6">
        <FormMessage success={state.success} />
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Back to log in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        error={state.fieldErrors?.email}
      />
      <SubmitButton className="w-full" pendingText="Sending...">
        Send reset link
      </SubmitButton>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action] = useFormState(resetPassword, {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      {state.error && (
        <p className="text-sm">
          <Link href="/forgot-password" className="font-medium text-primary hover:underline">
            Request a new link
          </Link>
        </p>
      )}
      <input type="hidden" name="token" value={token} />
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="At least 8 characters."
        error={state.fieldErrors?.password}
      />
      <Field
        label="Confirm new password"
        name="confirm"
        type="password"
        autoComplete="new-password"
        required
        error={state.fieldErrors?.confirm}
      />
      <SubmitButton className="w-full" pendingText="Saving...">
        Set new password
      </SubmitButton>
    </form>
  );
}
