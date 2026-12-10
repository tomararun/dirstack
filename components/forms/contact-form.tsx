"use client";

import { useFormState } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import { sendContactMessage } from "@/lib/contact/actions";
import { CONTACT_TOPICS } from "@/lib/contact/topics";
import { Field, FormMessage, SelectField, SubmitButton, TextareaField } from "@/components/forms/form-fields";

export function ContactForm({ defaultName, defaultEmail }: { defaultName?: string; defaultEmail?: string }) {
  const [state, action] = useFormState(sendContactMessage, {});
  const errors = state.fieldErrors ?? {};

  if (state.success) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center">
        <CheckCircle2 className="mx-auto mb-3 h-8 w-8 text-emerald-500" />
        <p className="font-medium">{state.success}</p>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} />
      {/* Left empty by people; filled in by bots. */}
      <div aria-hidden className="absolute -left-[10000px] h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="Name" name="name" autoComplete="name" defaultValue={defaultName} required maxLength={80} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" defaultValue={defaultEmail} required error={errors.email} />
      </div>
      <SelectField
        label="Topic"
        name="topic"
        defaultValue={CONTACT_TOPICS[0]}
        options={CONTACT_TOPICS.map((t) => ({ value: t, label: t }))}
        error={errors.topic}
      />
      <TextareaField label="Message" name="message" rows={6} required maxLength={5000} error={errors.message} />
      <SubmitButton pendingText="Sending...">Send message</SubmitButton>
    </form>
  );
}
