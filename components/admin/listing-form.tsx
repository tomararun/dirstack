"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { Plus, Trash2 } from "lucide-react";
import { saveListing } from "@/app/admin/listings/actions";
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
import { LISTING_STATUSES, LISTING_STATUS_LABELS } from "@/lib/admin/constants";
import { generateSlug } from "@/lib/utils";
import type { DirectoryField, FAQ, PricingDetails } from "@/types";

export interface ListingFormDirectory {
  id: string;
  name: string;
  slug: string;
  showPricing: boolean;
  fields: DirectoryField[];
  categories: { id: string; name: string }[];
}

export interface ListingFormValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  longDescription: string;
  websiteUrl: string;
  logo: string;
  screenshots: string[];
  primaryCategoryId: string;
  categoryIds: string[];
  tags: string[];
  pricing: string;
  pricingDetails: PricingDetails | null;
  features: string[];
  faq: FAQ[];
  attributes: Record<string, string>;
  isFeatured: boolean;
  isTrending: boolean;
  status: string;
  rejectionReason: string;
}

export const EMPTY_LISTING: ListingFormValues = {
  name: "",
  slug: "",
  description: "",
  longDescription: "",
  websiteUrl: "",
  logo: "",
  screenshots: [],
  primaryCategoryId: "",
  categoryIds: [],
  tags: [],
  pricing: "",
  pricingDetails: null,
  features: [],
  faq: [],
  attributes: {},
  isFeatured: false,
  isTrending: false,
  status: "PUBLISHED",
  rejectionReason: "",
};

// --- FAQ -------------------------------------------------------------------

let nextUid = 1;

function FaqEditor({ initial, errors }: { initial: FAQ[]; errors: Record<string, string> }) {
  const [items, setItems] = useState(() => initial.map((item) => ({ ...item, uid: nextUid++ })));
  const serialised = JSON.stringify(items.map(({ question, answer }) => ({ question, answer })));
  const error = Object.entries(errors).find(([key]) => key.startsWith("faq"))?.[1];

  return (
    <div>
      <input type="hidden" name="faq" value={serialised} />
      {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={item.uid} className="rounded-xl border border-border p-3 space-y-2">
            <div className="flex gap-2">
              <Input
                aria-label={`Question ${index + 1}`}
                placeholder="Question"
                value={item.question}
                onChange={(e) =>
                  setItems((all) => all.map((i) => (i.uid === item.uid ? { ...i, question: e.target.value } : i)))
                }
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Remove question ${index + 1}`}
                onClick={() => setItems((all) => all.filter((i) => i.uid !== item.uid))}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <textarea
              aria-label={`Answer ${index + 1}`}
              placeholder="Answer"
              rows={2}
              value={item.answer}
              onChange={(e) =>
                setItems((all) => all.map((i) => (i.uid === item.uid ? { ...i, answer: e.target.value } : i)))
              }
              className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
            />
          </div>
        ))}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="mt-3 gap-1.5"
        onClick={() => setItems((all) => [...all, { question: "", answer: "", uid: nextUid++ }])}
      >
        <Plus className="h-4 w-4" />
        Add question
      </Button>
    </div>
  );
}

// --- pricing plans -----------------------------------------------------------

type TierKey = "free" | "starter" | "pro" | "enterprise";
interface TierState {
  enabled: boolean;
  price: string;
  period: string;
  description: string;
  features: string;
}

const TIERS: { key: TierKey; label: string; price: "none" | "number" | "text" }[] = [
  { key: "free", label: "Free", price: "none" },
  { key: "starter", label: "Starter", price: "number" },
  { key: "pro", label: "Pro", price: "number" },
  { key: "enterprise", label: "Enterprise", price: "text" },
];

function PricingEditor({ initial, errors }: { initial: PricingDetails | null; errors: Record<string, string> }) {
  const [tiers, setTiers] = useState<Record<TierKey, TierState>>(() => {
    const state = {} as Record<TierKey, TierState>;
    for (const { key } of TIERS) {
      const tier = initial?.[key] as
        | { price?: number | string; period?: string; description: string; features: string[] }
        | undefined;
      state[key] = {
        enabled: Boolean(tier),
        price: tier?.price != null ? String(tier.price) : "",
        period: tier?.period ?? "month",
        description: tier?.description ?? "",
        features: (tier?.features ?? []).join("\n"),
      };
    }
    return state;
  });

  const update = (key: TierKey, patch: Partial<TierState>) =>
    setTiers((all) => ({ ...all, [key]: { ...all[key], ...patch } }));

  const value: Record<string, unknown> = {};
  for (const { key, price } of TIERS) {
    const t = tiers[key];
    if (!t.enabled) continue;
    const base = {
      description: t.description,
      features: t.features.split("\n").map((f) => f.trim()).filter(Boolean),
    };
    if (price === "none") value[key] = base;
    if (price === "number") value[key] = { ...base, price: t.price === "" ? NaN : Number(t.price), period: t.period };
    if (price === "text") value[key] = { ...base, price: t.price };
  }
  const anyEnabled = Object.keys(value).length > 0;
  const error = Object.entries(errors).find(([key]) => key.startsWith("pricingDetails"))?.[1];

  return (
    <div>
      {/* NaN does not survive JSON, so a blank price arrives as null and is refused. */}
      <input type="hidden" name="pricingDetails" value={anyEnabled ? JSON.stringify(value) : "null"} />
      {error && <p className="mb-2 text-xs text-destructive">Pricing plans: {error}</p>}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {TIERS.map(({ key, label, price }) => {
          const t = tiers[key];
          return (
            <div key={key} className="rounded-xl border border-border p-3">
              <label className="flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-primary"
                  checked={t.enabled}
                  onChange={(e) => update(key, { enabled: e.target.checked })}
                />
                {label} plan
              </label>
              {t.enabled && (
                <div className="mt-3 space-y-2">
                  {price === "number" && (
                    <div className="flex gap-2">
                      <Input
                        aria-label={`${label} price in dollars`}
                        type="number"
                        min={0}
                        step="0.01"
                        placeholder="Price ($)"
                        value={t.price}
                        onChange={(e) => update(key, { price: e.target.value })}
                      />
                      <select
                        aria-label={`${label} billing period`}
                        value={t.period}
                        onChange={(e) => update(key, { period: e.target.value })}
                        className="h-10 rounded-lg border border-input bg-background px-2 text-sm"
                      >
                        <option value="month">per month</option>
                        <option value="year">per year</option>
                        <option value="one-time">one-time</option>
                      </select>
                    </div>
                  )}
                  {price === "text" && (
                    <Input
                      aria-label={`${label} price`}
                      placeholder="e.g. Custom"
                      value={t.price}
                      onChange={(e) => update(key, { price: e.target.value })}
                    />
                  )}
                  <Input
                    aria-label={`${label} description`}
                    placeholder="Who it's for"
                    value={t.description}
                    onChange={(e) => update(key, { description: e.target.value })}
                  />
                  <textarea
                    aria-label={`${label} features, one per line`}
                    placeholder="What's included, one per line"
                    rows={3}
                    value={t.features}
                    onChange={(e) => update(key, { features: e.target.value })}
                    className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- form --------------------------------------------------------------------

export function ListingForm({
  directory,
  initial = EMPTY_LISTING,
  saved,
}: {
  directory: ListingFormDirectory;
  initial?: ListingFormValues;
  saved?: string;
}) {
  const [state, action] = useFormState(saveListing, saved ? { success: saved } : {});
  const errors = state.fieldErrors ?? {};
  const isNew = !initial.id;

  const [name, setName] = useState(initial.name);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [status, setStatus] = useState(initial.status);

  const categoryOptions = [
    { value: "", label: "None" },
    ...directory.categories.map((c) => ({ value: c.id, label: c.name })),
  ];

  return (
    <form action={action} className="space-y-8" noValidate>
      <FormMessage error={state.error} success={state.success} />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="directoryId" value={directory.id} />

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Basics</h2>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field
            label="Name"
            name="name"
            value={name}
            required
            maxLength={100}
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
            error={errors.slug}
            hint={`/${directory.slug}/${slug || "url-name"}`}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
          />
        </div>
        <Field
          label="Website"
          name="websiteUrl"
          type="url"
          defaultValue={initial.websiteUrl}
          required
          placeholder="https://"
          error={errors.websiteUrl}
        />
        <TextareaField
          label="Short description"
          name="description"
          defaultValue={initial.description}
          required
          maxLength={300}
          rows={2}
          error={errors.description}
          hint="One or two sentences, shown on cards and in search results."
        />
        <TextareaField
          label="Full description"
          name="longDescription"
          defaultValue={initial.longDescription}
          maxLength={10000}
          rows={6}
          error={errors.longDescription}
          hint="Shown on the listing page. Line breaks are kept."
        />
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Images</h2>
        <Field
          label="Logo link"
          name="logo"
          type="url"
          defaultValue={initial.logo}
          placeholder="https://"
          error={errors.logo}
          hint="A square image, https only. Leave empty to show the first letter of the name."
        />
        <TextareaField
          label="Screenshot links"
          name="screenshots"
          defaultValue={initial.screenshots.join("\n")}
          rows={3}
          placeholder="https://... (one per line)"
          error={Object.entries(errors).find(([key]) => key.startsWith("screenshots"))?.[1]}
          hint="One https link per line, up to 10."
        />
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Categories and tags</h2>
        {directory.categories.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This directory has no categories yet. Add them on the directory&apos;s page.
          </p>
        ) : (
          <>
            <SelectField
              label="Main category"
              name="primaryCategoryId"
              defaultValue={initial.primaryCategoryId}
              options={categoryOptions}
              error={errors.primaryCategoryId}
              hint="Used for breadcrumbs and 'similar' suggestions."
            />
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Also show in</legend>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {directory.categories.map((category) => (
                  <label key={category.id} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="categoryIds"
                      value={category.id}
                      defaultChecked={initial.categoryIds.includes(category.id)}
                      className="h-4 w-4 accent-primary"
                    />
                    {category.name}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}
        <Field
          label="Tags"
          name="tags"
          defaultValue={initial.tags.join(", ")}
          placeholder="writing, seo, marketing"
          error={Object.entries(errors).find(([key]) => key.startsWith("tags"))?.[1]}
          hint="Separated by commas. Used by search."
        />
      </section>

      {directory.fields.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-lg font-semibold">{directory.name} details</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {directory.fields.map((field) =>
              field.type === "select" ? (
                <SelectField
                  key={field.key}
                  label={field.label}
                  name={`attr_${field.key}`}
                  defaultValue={initial.attributes[field.key] ?? ""}
                  options={[{ value: "", label: "Not set" }, ...(field.options ?? []).map((o) => ({ value: o, label: o }))]}
                  error={errors[`attributes.${field.key}`]}
                />
              ) : (
                <Field
                  key={field.key}
                  label={field.label}
                  name={`attr_${field.key}`}
                  type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
                  defaultValue={initial.attributes[field.key] ?? ""}
                  error={errors[`attributes.${field.key}`]}
                />
              )
            )}
          </div>
        </section>
      )}

      {directory.showPricing && (
        <section className="space-y-5">
          <h2 className="text-lg font-semibold">Pricing</h2>
          <SelectField
            label="Pricing model"
            name="pricing"
            defaultValue={initial.pricing}
            options={[
              { value: "", label: "Not set" },
              { value: "free", label: "Free" },
              { value: "freemium", label: "Freemium" },
              { value: "paid", label: "Paid" },
            ]}
            error={errors.pricing}
          />
          <PricingEditor initial={initial.pricingDetails} errors={errors} />
        </section>
      )}

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Highlights and FAQ</h2>
        <TextareaField
          label="Highlights"
          name="features"
          defaultValue={initial.features.join("\n")}
          rows={4}
          placeholder="One per line"
          error={Object.entries(errors).find(([key]) => key.startsWith("features"))?.[1]}
        />
        <div>
          <p className="mb-2 text-sm font-medium">Frequently asked questions</p>
          <FaqEditor initial={initial.faq} errors={errors} />
        </div>
      </section>

      <section className="space-y-5">
        <h2 className="text-lg font-semibold">Visibility</h2>
        <SelectField
          label="Status"
          name="status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={LISTING_STATUSES.map((s) => ({ value: s, label: LISTING_STATUS_LABELS[s] }))}
          error={errors.status}
          hint="Only published listings appear on the site, and only while their directory is published."
        />
        {status === "REJECTED" && (
          <TextareaField
            label="Reason for rejecting"
            name="rejectionReason"
            defaultValue={initial.rejectionReason}
            maxLength={500}
            rows={2}
            hint="Shown to the person who submitted it, on their dashboard."
            error={errors.rejectionReason}
          />
        )}
        <div className="flex flex-wrap gap-6">
          <CheckboxField
            label="Featured"
            name="isFeatured"
            defaultChecked={initial.isFeatured}
            hint="Shown in Featured on the homepage."
          />
          <CheckboxField
            label="Trending"
            name="isTrending"
            defaultChecked={initial.isTrending}
            hint="Shown in Trending on the homepage."
          />
        </div>
      </section>

      <div className="flex items-center gap-3 border-t border-border pt-6">
        <SubmitButton pendingText="Saving...">{isNew ? "Create listing" : "Save changes"}</SubmitButton>
        {state.error && <span className="text-sm text-destructive">{state.error}</span>}
      </div>
    </form>
  );
}
