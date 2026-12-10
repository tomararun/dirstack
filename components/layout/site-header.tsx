import { getPublishedDirectories } from "@/lib/db/queries";
import { Navbar } from "./navbar";

/** Server wrapper: loads the live directories for the navigation menu. */
export async function SiteHeader() {
  const directories = await getPublishedDirectories();
  return (
    <Navbar
      directories={directories.map(({ slug, name, icon, color, tagline }) => ({
        slug,
        name,
        icon,
        color,
        tagline,
      }))}
    />
  );
}
