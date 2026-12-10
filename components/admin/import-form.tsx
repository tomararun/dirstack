"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormState } from "react-dom";
import { Download } from "lucide-react";
import { importListings, type ImportState } from "@/app/admin/listings/import/actions";
import { CheckboxField, FormMessage, SelectField, SubmitButton } from "@/components/forms/form-fields";
import { Button } from "@/components/ui/button";

export function ImportForm({ directories }: { directories: { slug: string; name: string }[] }) {
  const [state, action] = useFormState<ImportState, FormData>(importListings, {});
  const [directory, setDirectory] = useState(directories[0]?.slug ?? "");
  const errors = state.fieldErrors ?? {};
  const report = state.report;

  return (
    <div className="space-y-6">
      <form action={action} className="space-y-5" noValidate>
        <FormMessage error={state.error} />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[1fr_auto] sm:items-end">
          <SelectField
            label="Import into"
            name="directory"
            value={directory}
            onChange={(e) => setDirectory(e.target.value)}
            options={directories.map((d) => ({ value: d.slug, label: d.name }))}
            error={errors.directory}
          />
          <a href={`/admin/listings/import/template?directory=${directory}`} download>
            <Button type="button" variant="outline" className="w-full gap-1.5">
              <Download className="h-4 w-4" />
              Download template
            </Button>
          </a>
        </div>
        <div>
          <label htmlFor="file" className="mb-1.5 block text-sm font-medium">
            CSV file
          </label>
          <input
            id="file"
            name="file"
            type="file"
            accept=".csv,text/csv"
            required
            aria-invalid={errors.file ? true : undefined}
            className="block w-full text-sm file:mr-3 file:rounded-lg file:border file:border-input file:bg-background file:px-3 file:py-2 file:text-sm file:font-medium hover:file:bg-accent"
          />
          {errors.file ? (
            <p className="mt-1.5 text-xs text-destructive">{errors.file}</p>
          ) : (
            <p className="mt-1.5 text-xs text-muted-foreground">Up to 5 MB and 2,000 rows. UTF-8, first row is the header.</p>
          )}
        </div>
        <CheckboxField
          label="Publish imported listings straight away"
          name="publish"
          defaultChecked
          hint="Otherwise they are saved as Waiting, so you can check them before publishing."
        />
        <CheckboxField
          label="Create categories that don't exist yet"
          name="createCategories"
          hint="Otherwise rows with an unknown category are reported and not imported."
        />
        <SubmitButton pendingText="Importing...">Import</SubmitButton>
      </form>

      {report && (
        <section aria-live="polite" className="rounded-2xl border border-border p-5 space-y-4">
          <h2 className="font-semibold">Import into {report.directoryName}</h2>
          <ul className="grid grid-cols-3 gap-3 text-center">
            <li className="rounded-xl bg-emerald-500/10 p-3">
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">{report.created}</p>
              <p className="text-xs text-muted-foreground">created</p>
            </li>
            <li className="rounded-xl bg-muted p-3">
              <p className="text-2xl font-bold">{report.skipped.length}</p>
              <p className="text-xs text-muted-foreground">already there</p>
            </li>
            <li className="rounded-xl bg-destructive/10 p-3">
              <p className="text-2xl font-bold text-destructive">{report.failed.length}</p>
              <p className="text-xs text-muted-foreground">with problems</p>
            </li>
          </ul>
          {report.createdCategories.length > 0 && (
            <p className="text-sm">New categories: {report.createdCategories.join(", ")}</p>
          )}
          {report.ignoredColumns.length > 0 && (
            <p className="text-sm text-muted-foreground">
              Columns not used: {report.ignoredColumns.join(", ")}
            </p>
          )}
          {[...report.failed, ...report.skipped].length > 0 && (
            <div className="max-h-80 overflow-y-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-muted text-left text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2 font-medium">Row</th>
                    <th className="px-3 py-2 font-medium">Name</th>
                    <th className="px-3 py-2 font-medium">What happened</th>
                  </tr>
                </thead>
                <tbody>
                  {report.failed.map((r) => (
                    <tr key={`f${r.row}`} className="border-t border-border">
                      <td className="px-3 py-2 tabular-nums">{r.row}</td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2 text-destructive">{r.reason}</td>
                    </tr>
                  ))}
                  {report.skipped.map((r) => (
                    <tr key={`s${r.row}`} className="border-t border-border">
                      <td className="px-3 py-2 tabular-nums">{r.row}</td>
                      <td className="px-3 py-2">{r.name}</td>
                      <td className="px-3 py-2 text-muted-foreground">Skipped: {r.reason}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {report.created > 0 && (
            <Link href={`/admin/listings?directory=${directory}`} className="inline-block text-sm font-medium text-primary hover:underline">
              See the listings
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
