"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { Search, X } from "lucide-react";
import { saveCollection } from "@/app/admin/collections/actions";
import { CheckboxField, Field, FormMessage, SubmitButton, TextareaField } from "@/components/forms/form-fields";
import { Input } from "@/components/ui/input";
import { generateSlug } from "@/lib/utils";

export interface PickableListing {
  id: string;
  name: string;
  directory: string;
  status: string;
}

interface CollectionValues {
  id?: string;
  name: string;
  slug: string;
  description: string;
  isFeatured: boolean;
  isPopular: boolean;
  listingIds: string[];
}

export function CollectionForm({
  listings,
  initial,
  saved,
}: {
  listings: PickableListing[];
  initial?: CollectionValues;
  saved?: string;
}) {
  const [state, action] = useFormState(saveCollection, saved ? { success: saved } : {});
  const errors = state.fieldErrors ?? {};
  const isNew = !initial?.id;

  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [selected, setSelected] = useState<string[]>(initial?.listingIds ?? []);
  const [query, setQuery] = useState("");

  const byId = useMemo(() => new Map(listings.map((l) => [l.id, l])), [listings]);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return listings
      .filter((l) => !selected.includes(l.id))
      .filter((l) => !q || l.name.toLowerCase().includes(q) || l.directory.toLowerCase().includes(q))
      .slice(0, 50);
  }, [listings, selected, query]);

  return (
    <form action={action} className="space-y-6" noValidate>
      <FormMessage error={state.error} success={state.success} />
      {initial?.id && <input type="hidden" name="id" value={initial.id} />}
      {selected.map((id) => (
        <input key={id} type="hidden" name="listingIds" value={id} />
      ))}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          value={name}
          required
          maxLength={80}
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
          hint={`/collections/${slug || "url-name"}`}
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
        maxLength={500}
        rows={2}
        error={errors.description}
      />
      <div className="flex flex-wrap gap-6">
        <CheckboxField
          label="Featured"
          name="isFeatured"
          defaultChecked={initial?.isFeatured}
          hint="Shown on the homepage."
        />
        <CheckboxField label="Popular" name="isPopular" defaultChecked={initial?.isPopular} hint="Gets a Popular badge." />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium">In this collection ({selected.length})</p>
          {errors.listingIds && <p className="mb-2 text-xs text-destructive">{errors.listingIds}</p>}
          <ul className="max-h-80 overflow-y-auto rounded-xl border border-border divide-y divide-border">
            {selected.length === 0 && <li className="p-3 text-sm text-muted-foreground">Nothing added yet.</li>}
            {selected.map((id) => {
              const listing = byId.get(id);
              return (
                <li key={id} className="flex items-center justify-between gap-2 p-2.5 text-sm">
                  <span className="min-w-0">
                    <span className="font-medium">{listing?.name ?? "Deleted listing"}</span>
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {listing?.directory}
                      {listing && listing.status !== "PUBLISHED" && " · not public"}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected((all) => all.filter((x) => x !== id))}
                    className="rounded-md p-1 text-muted-foreground hover:bg-accent hover:text-foreground"
                    aria-label={`Remove ${listing?.name ?? "listing"}`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <label htmlFor="collection-search" className="mb-2 block text-sm font-medium">
            Add listings
          </label>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="collection-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or directory"
              className="pl-9"
            />
          </div>
          <ul className="max-h-72 overflow-y-auto rounded-xl border border-border divide-y divide-border">
            {matches.length === 0 && <li className="p-3 text-sm text-muted-foreground">No matches.</li>}
            {matches.map((listing) => (
              <li key={listing.id}>
                <button
                  type="button"
                  onClick={() => setSelected((all) => [...all, listing.id])}
                  className="flex w-full items-center justify-between gap-2 p-2.5 text-left text-sm hover:bg-accent"
                >
                  <span className="min-w-0">
                    <span className="font-medium">{listing.name}</span>
                    <span className="ml-1.5 text-xs text-muted-foreground">{listing.directory}</span>
                  </span>
                  <span className="text-xs font-medium text-primary">Add</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Only published listings in published directories show on the site.
          </p>
        </div>
      </div>

      <SubmitButton pendingText="Saving...">{isNew ? "Create collection" : "Save changes"}</SubmitButton>
    </form>
  );
}
