"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { saveCategory } from "@/app/admin/directories/actions";
import { Field, FormMessage, SelectField, SubmitButton, TextareaField } from "@/components/forms/form-fields";
import { Input } from "@/components/ui/input";
import { DynamicIcon, ICON_NAMES } from "@/components/ui/dynamic-icon";
import { generateSlug } from "@/lib/utils";

interface CategoryValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
}

export function CategoryForm({
  directoryId,
  directorySlug,
  initial,
}: {
  directoryId: string;
  directorySlug: string;
  initial?: CategoryValues;
}) {
  const [state, action] = useFormState(saveCategory, {});
  const errors = state.fieldErrors ?? {};
  const isNew = !initial?.id;

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [icon, setIcon] = useState(initial?.icon ?? "Zap");
  const [color, setColor] = useState(initial?.color ?? "#6366F1");

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} success={state.success} />
      <input type="hidden" name="directoryId" value={directoryId} />
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          value={name}
          required
          maxLength={60}
          error={errors.name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(generateSlug(e.target.value));
          }}
        />
        <Field
          label="URL name"
          name="slug"
          value={slug}
          required
          error={errors.slug}
          hint={`/${directorySlug}/category/${slug || "url-name"}`}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
        />
      </div>
      <TextareaField
        label="Description"
        name="description"
        defaultValue={initial?.description ?? ""}
        maxLength={300}
        rows={2}
        error={errors.description}
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <SelectField
          label="Icon"
          name="icon"
          value={icon}
          onChange={(e) => setIcon(e.target.value)}
          options={ICON_NAMES.map((n) => ({ value: n, label: n }))}
        />
        <div>
          <label htmlFor="category-color" className="mb-1.5 block text-sm font-medium">
            Colour
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              aria-label="Pick a colour"
              value={/^#[0-9a-fA-F]{6}$/.test(color) ? color : "#6366F1"}
              onChange={(e) => setColor(e.target.value.toUpperCase())}
              className="h-10 w-12 cursor-pointer rounded-lg border border-input bg-background p-1"
            />
            <Input id="category-color" name="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </div>
          {errors.color && <p className="mt-1.5 text-xs text-destructive">{errors.color}</p>}
        </div>
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}15` }}
          aria-hidden
        >
          <DynamicIcon name={icon} className="h-5 w-5" style={{ color }} />
        </div>
      </div>
      <SubmitButton pendingText="Saving...">{isNew ? "Add category" : "Save category"}</SubmitButton>
    </form>
  );
}
