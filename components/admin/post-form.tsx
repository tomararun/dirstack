"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { savePost } from "@/app/admin/blog/actions";
import { Field, FormMessage, SelectField, SubmitButton, TextareaField } from "@/components/forms/form-fields";
import { generateSlug } from "@/lib/utils";

interface PostValues {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  authorName: string;
  tags: string[];
  status: string;
}

export function PostForm({ initial, saved }: { initial: PostValues; saved?: string }) {
  const [state, action] = useFormState(savePost, saved ? { success: saved } : {});
  const errors = state.fieldErrors ?? {};
  const isNew = !initial.id;

  const [title, setTitle] = useState(initial.title);
  const [slug, setSlug] = useState(initial.slug);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  return (
    <form action={action} className="space-y-5" noValidate>
      <FormMessage error={state.error} success={state.success} />
      {initial.id && <input type="hidden" name="id" value={initial.id} />}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Title"
          name="title"
          value={title}
          required
          maxLength={150}
          error={errors.title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!slugTouched) setSlug(generateSlug(e.target.value));
          }}
        />
        <Field
          label="URL name"
          name="slug"
          value={slug}
          required
          error={errors.slug}
          hint={`/blog/${slug || "url-name"}`}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value);
          }}
        />
      </div>
      <TextareaField
        label="Summary"
        name="excerpt"
        defaultValue={initial.excerpt}
        maxLength={300}
        rows={2}
        error={errors.excerpt}
        hint="Shown on the blog list."
      />
      <TextareaField
        label="Post"
        name="content"
        defaultValue={initial.content}
        rows={18}
        className="font-mono text-[13px]"
        error={errors.content}
        hint="Written in Markdown: # headings, **bold**, [links](https://...), - lists."
      />
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field
          label="Cover image link"
          name="coverImage"
          type="url"
          defaultValue={initial.coverImage}
          placeholder="https://"
          error={errors.coverImage}
        />
        <Field label="Author" name="authorName" defaultValue={initial.authorName} maxLength={80} error={errors.authorName} />
        <Field
          label="Tags"
          name="tags"
          defaultValue={initial.tags.join(", ")}
          placeholder="guides, ai"
          error={Object.entries(errors).find(([key]) => key.startsWith("tags"))?.[1]}
          hint="Separated by commas."
        />
        <SelectField
          label="Status"
          name="status"
          defaultValue={initial.status}
          options={[
            { value: "DRAFT", label: "Draft (not public)" },
            { value: "PUBLISHED", label: "Published" },
          ]}
          error={errors.status}
        />
      </div>
      <SubmitButton pendingText="Saving...">{isNew ? "Create post" : "Save changes"}</SubmitButton>
    </form>
  );
}
