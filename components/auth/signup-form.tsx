"use client";

import { useFormState } from "react-dom";
import { signup } from "@/lib/auth/actions";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-fields";

export function SignupForm({ callbackUrl }: { callbackUrl: string }) {
  const [state, action] = useFormState(signup, {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <Field
        label="Name"
        name="name"
        autoComplete="name"
        placeholder="Your name"
        required
        maxLength={80}
        error={state.fieldErrors?.name}
      />
      <Field
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
        error={state.fieldErrors?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="At least 8 characters."
        error={state.fieldErrors?.password}
      />
      <SubmitButton className="w-full" pendingText="Creating account...">
        Create account
      </SubmitButton>
    </form>
  );
}
