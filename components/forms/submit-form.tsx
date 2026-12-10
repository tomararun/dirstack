"use client";

import { useState } from "react";
import Link from "next/link";
import { Category, Directory } from "@/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { PlusCircle, CheckCircle2 } from "lucide-react";

const pricingOptions = [
  { value: "free", label: "Free" },
  { value: "freemium", label: "Freemium" },
  { value: "paid", label: "Paid" },
];

interface SubmitFormProps {
  directories: Directory[];
  categories: Category[];
  initialDirectory?: string;
}

export function SubmitForm({ directories, categories, initialDirectory }: SubmitFormProps) {
  const [directorySlug, setDirectorySlug] = useState(
    directories.some((d) => d.slug === initialDirectory) ? initialDirectory! : ""
  );
  const [isLoading, setIsLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const directory = directories.find((d) => d.slug === directorySlug);
  const directoryCategories = categories.filter((c) => c.directory.slug === directorySlug);
  const noun = directory ? directory.itemSingular.toLowerCase() : "listing";

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    // TODO(phase 3): replace with a server action that stores a PENDING listing.
    setTimeout(() => {
      setIsLoading(false);
      setSubmitted(true);
    }, 900);
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="h-7 w-7 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold mb-3">Thanks for your submission!</h1>
        <p className="text-muted-foreground mb-8">
          Your {noun} has been received and will be reviewed by our team. We&apos;ll be in touch soon.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button variant="outline" onClick={() => setSubmitted(false)}>
            Submit another
          </Button>
          <Link href={directory ? `/${directory.slug}` : "/"}>
            <Button>Browse {directory ? directory.name : "directories"}</Button>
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
          Know something that belongs in one of our directories? Share it with the community. All
          submissions are reviewed before publishing.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <Select
          label="Directory"
          name="directory"
          value={directorySlug}
          onChange={(e) => setDirectorySlug(e.target.value)}
          required
        >
          <option value="" disabled>
            Choose where this belongs
          </option>
          {directories.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </Select>

        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
            Name
          </label>
          <Input id="name" name="name" placeholder={`Name of the ${noun}`} required />
        </div>

        <div>
          <label htmlFor="website" className="mb-1.5 block text-sm font-medium">
            Website URL
          </label>
          <Input id="website" name="website" type="url" placeholder="https://" required />
        </div>

        <div>
          <label htmlFor="tagline" className="mb-1.5 block text-sm font-medium">
            Tagline
          </label>
          <Input id="tagline" name="tagline" placeholder="A short one-line summary" required />
        </div>

        <div>
          <label htmlFor="description" className="mb-1.5 block text-sm font-medium">
            Description
          </label>
          <Textarea
            id="description"
            name="description"
            placeholder={`Describe the ${noun} and who it's for...`}
            className="min-h-[120px]"
            required
          />
        </div>

        {(directoryCategories.length > 0 || directory?.showPricing) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {directoryCategories.length > 0 && (
              <Select key={directorySlug} label="Category" name="category" defaultValue="" required>
                <option value="" disabled>
                  Select a category
                </option>
                {directoryCategories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </Select>
            )}

            {directory?.showPricing && (
              <Select label="Pricing" name="pricing" defaultValue="" required>
                <option value="" disabled>
                  Select pricing
                </option>
                {pricingOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            )}
          </div>
        )}

        {directory?.fields.map((field) => (
          <div key={`${directorySlug}-${field.key}`}>
            {field.type === "select" ? (
              <Select label={field.label} name={`field_${field.key}`} defaultValue="">
                <option value="">Not specified</option>
                {field.options?.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            ) : (
              <>
                <label
                  htmlFor={`field_${field.key}`}
                  className="mb-1.5 block text-sm font-medium"
                >
                  {field.label}
                </label>
                <Input
                  id={`field_${field.key}`}
                  name={`field_${field.key}`}
                  type={field.type === "number" ? "number" : field.type === "url" ? "url" : "text"}
                />
              </>
            )}
          </div>
        ))}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Your email
          </label>
          <Input id="email" name="email" type="email" placeholder="you@example.com" required />
          <p className="mt-1.5 text-xs text-muted-foreground">
            We&apos;ll only use this to contact you about your submission.
          </p>
        </div>

        <Button type="submit" className="w-full" isLoading={isLoading}>
          {isLoading ? "Submitting..." : "Submit for review"}
        </Button>
      </form>
    </div>
  );
}
