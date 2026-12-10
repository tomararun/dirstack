import type { Metadata } from "next";
import { getCategories, getPublishedDirectories } from "@/lib/db/queries";
import { SubmitForm } from "@/components/forms/submit-form";

export const metadata: Metadata = {
  title: "Submit a Listing",
  description: "Suggest a tool, newsletter, guide, course or startup for one of our directories.",
  alternates: { canonical: "/submit" },
};

interface Props {
  searchParams: { directory?: string };
}

export default async function SubmitPage({ searchParams }: Props) {
  const [directories, categories] = await Promise.all([
    getPublishedDirectories(),
    getCategories(),
  ]);

  return (
    <SubmitForm
      directories={directories}
      categories={categories}
      initialDirectory={searchParams.directory}
    />
  );
}
