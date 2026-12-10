import { getPublishedDirectories } from "@/lib/db/queries";
import { getSessionUser } from "@/lib/auth/session";
import { Navbar } from "./navbar";

/** Server wrapper: loads the live directories and the signed-in user. */
export async function SiteHeader() {
  const [directories, user] = await Promise.all([getPublishedDirectories(), getSessionUser()]);
  return (
    <Navbar
      directories={directories.map(({ slug, name, icon, color, tagline }) => ({
        slug,
        name,
        icon,
        color,
        tagline,
      }))}
      user={
        user
          ? { name: user.name ?? null, email: user.email ?? "", isAdmin: user.role === "ADMIN" }
          : null
      }
    />
  );
}
