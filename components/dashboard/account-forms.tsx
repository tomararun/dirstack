"use client";

import { useFormState } from "react-dom";
import { changePassword, deleteAccount, updateProfile } from "@/app/dashboard/actions";
import { resendVerification } from "@/lib/auth/actions";
import { Field, FormMessage, SubmitButton } from "@/components/forms/form-fields";
import { Textarea } from "@/components/ui/textarea";
import { MailWarning } from "lucide-react";

export function ProfileForm({ name, email, bio }: { name: string; email: string; bio: string }) {
  const [state, action] = useFormState(updateProfile, {});
  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} success={state.success} />
      <Field
        label="Display name"
        name="name"
        defaultValue={name}
        autoComplete="name"
        required
        maxLength={80}
        error={state.fieldErrors?.name}
      />
      <Field
        label="Email"
        name="email-readonly"
        defaultValue={email}
        readOnly
        disabled
        hint="Your email can't be changed yet."
      />
      <div>
        <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">
          Bio
        </label>
        <Textarea
          id="bio"
          name="bio"
          defaultValue={bio}
          rows={3}
          maxLength={300}
          placeholder="A line or two about you"
          aria-invalid={state.fieldErrors?.bio ? true : undefined}
        />
        {state.fieldErrors?.bio && (
          <p className="mt-1.5 text-xs text-destructive">{state.fieldErrors.bio}</p>
        )}
      </div>
      <SubmitButton pendingText="Saving...">Save changes</SubmitButton>
    </form>
  );
}

export function PasswordForm({ hasPassword, saved }: { hasPassword: boolean; saved: boolean }) {
  const [state, action] = useFormState(
    changePassword,
    saved ? { success: "Password changed. Other devices have been signed out." } : {}
  );
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} success={state.success} />
      {hasPassword && (
        <Field
          label="Current password"
          name="current"
          type="password"
          autoComplete="current-password"
          required
          error={state.fieldErrors?.current}
        />
      )}
      <Field
        label="New password"
        name="password"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        hint="At least 8 characters. Other devices will be signed out."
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
      <SubmitButton pendingText="Saving...">
        {hasPassword ? "Change password" : "Set password"}
      </SubmitButton>
    </form>
  );
}

export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action] = useFormState(deleteAccount, {});
  return (
    <form action={action} className="space-y-4" noValidate>
      <FormMessage error={state.error} />
      {hasPassword && (
        <Field
          label="Your password"
          name="password"
          id="delete-password"
          type="password"
          autoComplete="current-password"
          required
          error={state.fieldErrors?.password}
        />
      )}
      <Field
        label="Type DELETE to confirm"
        name="confirm"
        id="delete-confirm"
        autoComplete="off"
        required
        error={state.fieldErrors?.confirm}
      />
      <SubmitButton variant="destructive" pendingText="Deleting...">
        Delete my account
      </SubmitButton>
    </form>
  );
}

export function VerifyEmailBanner({ email }: { email: string }) {
  const [state, action] = useFormState(resendVerification, {});
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
      <MailWarning className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <p className="flex-1 text-sm">
        {state.success ?? (
          <>
            Please confirm your email address. We sent a link to <strong>{email}</strong>.
          </>
        )}
      </p>
      {!state.success && (
        <form action={action}>
          <SubmitButton variant="outline" className="h-9 bg-background" pendingText="Sending...">
            Resend link
          </SubmitButton>
        </form>
      )}
    </div>
  );
}
