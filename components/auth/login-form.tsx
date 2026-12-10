"use client";

import Link from "next/link";
import { useFormState } from "react-dom";
import { login, type FormState } from "@/lib/auth/actions";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-fields";

export function LoginForm({ callbackUrl, notice }: { callbackUrl: string; notice?: FormState }) {
  const [state, action] = useFormState(login, notice ?? {});

  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} success={state.success} />
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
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
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
        labelAction={
          <Link href="/forgot-password" className="text-xs text-primary hover:underline">
            Forgot password?
          </Link>
        }
      />
      <SubmitButton className="w-full" pendingText="Logging in...">
        Log in
      </SubmitButton>
    </form>
  );
}
