"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { rejectSubmission } from "@/app/admin/submissions/actions";
import { SubmitButton } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";

export function RejectForm({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(rejectSubmission, {});

  if (!open) {
    return (
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        Reject
      </Button>
    );
  }

  return (
    <form action={action} className="w-full space-y-2">
      <input type="hidden" name="id" value={id} />
      <label htmlFor={`reason-${id}`} className="block text-sm font-medium">
        Why isn&apos;t &ldquo;{name}&rdquo; being listed?
      </label>
      <textarea
        id={`reason-${id}`}
        name="reason"
        rows={2}
        maxLength={500}
        required
        autoFocus
        placeholder="The submitter sees this on their dashboard and by email."
        className="flex w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
      />
      {state.error && (
        <p role="alert" className="text-xs text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex gap-2">
        <SubmitButton variant="destructive" className="h-9" pendingText="Rejecting...">
          Reject
        </SubmitButton>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
