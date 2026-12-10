"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormState } from "react-dom";
import { Category, Directory } from "@/types";
import { submitListing } from "@/lib/submissions/actions";
import {
  Field,
  FormMessage,
  SelectField,
  SubmitButton,
  TextareaField,
} from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { PlusCircle, CheckCircle2 } from "lucide-react";

interface SubmitFormProps {
  directories: Directory[];
  categories: Category[];
  initialDirectory?: string;
  email: string;
}

export function SubmitForm({ directories, categories, initialDirectory, email }: SubmitFormProps) {
  const [state, action] = useFormState(submitListing, {});
  const [directorySlug, setDirectorySlug] = useState(
    directories.some((d) => d.slug === initialDirectory) ? initialDirectory! : ""
  );
  // Remounts the form after a successful submission so it starts empty.
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<typeof state | undefined>();
  const errors = state.fieldErrors ?? {};

  const directory = directories.find((d) => d.slug === directorySlug);
  const directoryCategories = categories.filter((c) => c.directory.slug === directorySlug);
  const noun = directory ? directory.itemSingular.toLowerCase() : "listing";

  if (state.success && state !== dismissed) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold mb-3">Submission received</h1>
        <p className="text-muted-foreground mb-8" role="status">
          {state.success}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setDismissed(state);
              setFormKey((k) => k + 1);
            }}
          >
            Submit another
          </Button>
          <Link href="/dashboard?tab=submissions">
            <Button>See my submissions</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <PlusCircle className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Submit a Listing</h1>
        </div>
        <p className="text-muted-foreground">
          Know something that belongs in one of our directories? Every submission is reviewed before it
          goes live. We&apos;ll email you at <strong className="text-foreground">{email}</strong> when it has
          been looked at.
        </p>
      </div>

      <form key={formKey} action={action} className="space-y-5" noValidate>
        <FormMessage error={state.error} />
        <SelectField
          label="Directory"
          name="directory"
          value={directorySlug}
          onChange={(e) => setDirectorySlug(e.target.value)}
          required
          error={errors.directory}
          options={[
            { value: "", label: "Choose where this belongs" },
            ...directories.map((d) => ({ value: d.slug, label: d.name })),
          ]}
        />

        <Field label="Name" name="name" placeholder={`Name of the ${noun}`} required maxLength={100} error={errors.name} />
        <Field
          label="Website"
          name="website"
          type="url"
          placeholder="https://"
          required
          error={errors.website}
        />
        <Field
          label="Tagline"
          name="tagline"
          placeholder="A short one-line summary"
          required
          maxLength={300}
          error={errors.tagline}
        />
        <TextareaField
          label="Description"
          name="description"
          placeholder={`Describe the ${noun} and who it's for...`}
          rows={5}
          maxLength={10000}
          error={errors.description}
        />
        <TextareaField
          label="Highlights"
          name="features"
          placeholder="One per line (optional)"
          rows={3}
          error={errors.features}
        />

        {(directoryCategories.length > 0 || directory?.showPricing) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {directoryCategories.length > 0 && (
              <SelectField
                key={`category-${directorySlug}`}
                label="Category"
                name="category"
                defaultValue=""
                error={errors.category}
                options={[
                  { value: "", label: "Select a category" },
                  ...directoryCategories.map((c) => ({ value: c.id, label: c.name })),
                ]}
              />
            )}
            {directory?.showPricing && (
              <SelectField
                key={`pricing-${directorySlug}`}
                label="Pricing"
                name="pricing"
                defaultValue=""
                error={errors.pricing}
                options={[
                  { value: "", label: "Select pricing" },
                  { value: "free", label: "Free" },
                  { value: "freemium", label: "Freemium" },
                  { value: "paid", label: "Paid" },
                ]}
              />
            )}
          </div>
        )}

        {directory?.fields.map((field) =>
          field.type === "select" ? (
            <SelectField
              key={`${directorySlug}-${field.key}`}
              label={field.label}
              name={`field_${field.key}`}
              defaultValue=""
              error={errors[`field_${field.key}`]}
              options={[{ value: "", label: "Not specified" }, ...(field.options ?? []).map((o) => ({ value: o, label: o }))]}
            />
          ) : (
            <Field
              key={`${directorySlug}-${field.key}`}
              label={field.label}
              name={`field_${field.key}`}
              type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
              error={errors[`field_${field.key}`]}
            />
          )
        )}

        <SubmitButton className="w-full" pendingText="Submitting...">
          Submit for review
        </SubmitButton>
      </form>
    </div>
  );
}
