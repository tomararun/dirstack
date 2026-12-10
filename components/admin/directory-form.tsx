"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { Plus, Trash2 } from "lucide-react";
import { saveDirectory } from "@/app/admin/directories/actions";
import {
  CheckboxField,
  Field,
  FormMessage,
  SelectField,
  SubmitButton,
  TextareaField,
} from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DynamicIcon, ICON_NAMES } from "@/components/ui/dynamic-icon";
import { SCHEMA_TYPES } from "@/lib/admin/constants";
import { generateSlug } from "@/lib/utils";
import type { DirectoryField } from "@/types";

interface DirectoryValues {
  id?: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  icon: string;
  color: string;
  itemSingular: string;
  itemPlural: string;
  showPricing: boolean;
  schemaType: string;
  fields: DirectoryField[];
}

const EMPTY: DirectoryValues = {
  name: "",
  slug: "",
  tagline: "",
  description: "",
  icon: "Layers",
  color: "#6366F1",
  itemSingular: "Listing",
  itemPlural: "Listings",
  showPricing: false,
  schemaType: "Thing",
  fields: [],
};

type EditableField = DirectoryField & { optionsText: string; uid: number };

let nextUid = 1;

function FieldsEditor({ initial, errors }: { initial: DirectoryField[]; errors: Record<string, string> }) {
  const [fields, setFields] = useState<EditableField[]>(() =>
    initial.map((f) => ({ ...f, optionsText: (f.options ?? []).join(", "), uid: nextUid++ }))
  );

  const update = (uid: number, patch: Partial<EditableField>) =>
    setFields((all) => all.map((f) => (f.uid === uid ? { ...f, ...patch } : f)));

  const serialised = JSON.stringify(
    fields.map(({ key, label, type, optionsText }) => ({
      key,
      label,
      type,
      ...(type === "select"
        ? { options: optionsText.split(",").map((o) => o.trim()).filter(Boolean) }
        : {}),
    }))
  );

  return (
    <div>
      <input type="hidden" name="fields" value={serialised} />
      {errors.fields && <p className="mb-3 text-xs text-destructive">{errors.fields}</p>}
      {fields.length === 0 && (
        <p className="mb-3 text-sm text-muted-foreground">
          No custom fields. Listings will have the standard details only.
        </p>
      )}
      <div className="space-y-3">
        {fields.map((field, index) => {
          const fieldError = Object.entries(errors).find(([key]) => key.startsWith(`fields.${index}.`))?.[1];
          return (
            <div key={field.uid} className="rounded-xl border border-border p-3">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_9rem_auto]">
                <div>
                  <label className="mb-1 block text-xs font-medium" htmlFor={`field-label-${field.uid}`}>
                    Label
                  </label>
                  <Input
                    id={`field-label-${field.uid}`}
                    value={field.label}
                    placeholder="e.g. Frequency"
                    onChange={(e) => {
                      const label = e.target.value;
                      const autoKey = generateSlug(field.label).replace(/-/g, "_");
                      update(field.uid, {
                        label,
                        key: !field.key || field.key === autoKey ? generateSlug(label).replace(/-/g, "_") : field.key,
                      });
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" htmlFor={`field-key-${field.uid}`}>
                    Key (CSV column)
                  </label>
                  <Input
                    id={`field-key-${field.uid}`}
                    value={field.key}
                    placeholder="frequency"
                    onChange={(e) => update(field.uid, { key: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium" htmlFor={`field-type-${field.uid}`}>
                    Type
                  </label>
                  <select
                    id={`field-type-${field.uid}`}
                    value={field.type}
                    onChange={(e) => update(field.uid, { type: e.target.value as DirectoryField["type"] })}
                    className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="url">Link</option>
                    <option value="select">Choice</option>
                  </select>
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove field ${field.label || index + 1}`}
                    onClick={() => setFields((all) => all.filter((f) => f.uid !== field.uid))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {field.type === "select" && (
                <div className="mt-3">
                  <label className="mb-1 block text-xs font-medium" htmlFor={`field-options-${field.uid}`}>
                    Choices, separated by commas
                  </label>
                  <Input
                    id={`field-options-${field.uid}`}
                    value={field.optionsText}
                    placeholder="Daily, Weekly, Monthly"
                    onChange={(e) => update(field.uid, { optionsText: e.target.value })}
                  />
                </div>
              )}
              {fieldError && <p className="mt-2 text-xs text-destructive">{fieldError}</p>}
            </div>
          );
        })}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 gap-1.5"
        onClick={() =>
          setFields((all) => [...all, { key: "", label: "", type: "text", optionsText: "", uid: nextUid++ }])
        }
      >
        <Plus className="h-4 w-4" />
        Add field
      </Button>
    </div>
  );
}

export function DirectoryForm({ initial = EMPTY, saved }: { initial?: DirectoryValues; saved?: string }) {
  const [state, action] = useFormState(saveDirectory, saved ? { success: saved } : {});
  const errors = state.fieldErrors ?? {};
  const isNew = !initial.id;

  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [icon, setIcon] = useState(initial.icon);
  const [color, setColor] = useState(initial.color);

  return (
    <form action={action} className="space-y-8" noValidate>
      <FormMessage error={state.error} success={state.success} />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          value={name}
          required
          maxLength={60}
          placeholder="AI Newsletters"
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
          maxLength={80}
          placeholder="ai-newsletters"
          error={errors.slug}
          hint={
            isNew
              ? `The directory will live at /${slug || "url-name"}`
              : "Changing this changes every link to this directory and its listings."
          }
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
        />
        <Field
          label="Tagline"
          name="tagline"
          defaultValue={initial.tagline}
          maxLength={120}
          placeholder="Stay current without the noise"
          error={errors.tagline}
          hint="Shown in the navigation menu."
        />
        <SelectField
          label="Structured data type"
          name="schemaType"
          defaultValue={initial.schemaType}
          options={SCHEMA_TYPES.map((t) => ({ value: t, label: t }))}
          hint="The schema.org type search engines see for each listing."
          error={errors.schemaType}
        />
      </div>

      <TextareaField
        label="Description"
        name="description"
        defaultValue={initial.description}
        maxLength={500}
        rows={3}
        error={errors.description}
        hint="Shown at the top of the directory page and on its card."
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="One entry is called"
          name="itemSingular"
          defaultValue={initial.itemSingular}
          required
          maxLength={30}
          placeholder="Newsletter"
          error={errors.itemSingular}
        />
        <Field
          label="Several entries are called"
          name="itemPlural"
          defaultValue={initial.itemPlural}
          required
          maxLength={30}
          placeholder="Newsletters"
          error={errors.itemPlural}
        />
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <SelectField
            label="Icon"
            name="icon"
            value={icon}
            onChange={(e) => setIcon(e.target.value)}
            options={ICON_NAMES.map((n) => ({ value: n, label: n }))}
            error={errors.icon}
          />
        </div>
        <div>
          <label htmlFor="color" className="mb-1.5 block text-sm font-medium">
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
            <Input id="color" name="color" value={color} onChange={(e) => setColor(e.target.value)} />
          </div>
          {errors.color && <p className="mt-1.5 text-xs text-destructive">{errors.color}</p>}
        </div>
      </div>
      <div className="flex items-center gap-3 rounded-xl border border-border p-3">
        <div
          className="flex h-10 w-10 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${color}15` }}
        >
          <DynamicIcon name={icon} className="h-5 w-5" style={{ color }} />
        </div>
        <span className="text-sm text-muted-foreground">Preview</span>
      </div>

      <CheckboxField
        label="Listings have pricing"
        name="showPricing"
        defaultChecked={initial.showPricing}
        hint="Shows Free / Freemium / Paid, a pricing filter and a pricing tab on listings."
      />

      <div>
        <h3 className="text-sm font-medium">Custom fields</h3>
        <p className="mb-3 text-xs text-muted-foreground">
          Extra details every listing in this directory can have, shown in a Details box on the
          listing page. Renaming a key hides the values saved under the old key.
        </p>
        <FieldsEditor initial={initial.fields} errors={errors} />
      </div>

      <SubmitButton pendingText="Saving...">{isNew ? "Create directory" : "Save changes"}</SubmitButton>
    </form>
  );
}
