import { Compass } from "lucide-react";
import { Directory } from "@/types";
import { DirectoryCard } from "@/components/cards/directory-card";

interface DirectoriesSectionProps {
  directories: Directory[];
}

export function DirectoriesSection({ directories }: DirectoriesSectionProps) {
  if (directories.length === 0) return null;

  return (
    <section id="directories" className="py-16 lg:py-24 bg-muted/30 scroll-mt-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-2">
            <Compass className="h-5 w-5 text-primary" />
            <span className="text-sm font-medium text-primary">Directories</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold">Browse the directories</h2>
          <p className="text-muted-foreground mt-1">Each one curated around a single kind of resource</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {directories.map((directory) => (
            <DirectoryCard key={directory.id} directory={directory} />
          ))}
        </div>
      </div>
    </section>
  );
}
