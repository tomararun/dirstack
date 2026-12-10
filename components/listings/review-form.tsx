"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { Star } from "lucide-react";
import { deleteReview, saveReview } from "@/lib/reviews/actions";
import { Field, FormMessage, SubmitButton, TextareaField } from "@/components/forms/form-fields";
import { ActionButton } from "@/components/admin/action-button";
import { cn } from "@/lib/utils";

interface ExistingReview {
  id: string;
  rating: number;
  title: string;
  content: string;
}

function StarPicker({ value, onChange, error }: { value: number; onChange: (v: number) => void; error?: string }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">Your rating</legend>
      <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer" onMouseEnter={() => setHover(n)}>
            <input
              type="radio"
              name="rating"
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
            />
            <span className="sr-only">
              {n} star{n === 1 ? "" : "s"}
            </span>
            <Star
              aria-hidden
              className={cn(
                "h-7 w-7 rounded transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                n <= shown ? "fill-amber-400 text-amber-400" : "text-muted-foreground/40"
              )}
            />
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-xs text-destructive">{error}</p>}
    </fieldset>
  );
}

export function ReviewForm({ listingId, existing }: { listingId: string; existing?: ExistingReview }) {
  const [state, action] = useFormState(saveReview, {});
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const errors = state.fieldErrors ?? {};

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="mb-4 font-semibold">{existing ? "Your review" : "Write a review"}</h3>
      <form action={action} className="space-y-4" noValidate>
        <FormMessage error={state.error} success={state.success} />
        <input type="hidden" name="listingId" value={listingId} />
        <StarPicker value={rating} onChange={setRating} error={errors.rating} />
        <Field label="Title" name="title" id="review-title" defaultValue={existing?.title} maxLength={120} required error={errors.title} />
        <TextareaField
          label="Review"
          name="content"
          id="review-content"
          defaultValue={existing?.content}
          rows={4}
          maxLength={3000}
          required
          error={errors.content}
          hint="What did you use it for? What worked, and what didn't?"
        />
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton pendingText="Saving...">{existing ? "Update review" : "Post review"}</SubmitButton>
        </div>
      </form>
      {existing && (
        <div className="mt-3 border-t border-border pt-3">
          <ActionButton
            action={deleteReview}
            values={{ id: existing.id }}
            variant="ghost"
            confirm="Delete your review?"
          >
            Delete my review
          </ActionButton>
        </div>
      )}
    </div>
  );
}
