"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { toggleBookmark } from "@/lib/bookmarks/actions";

interface BookmarksContextValue {
  /** False until the saved set has been loaded the first time. */
  ready: boolean;
  isBookmarked: (listingId: string) => boolean;
  toggle: (listingId: string) => Promise<void>;
  pending: (listingId: string) => boolean;
}

const BookmarksContext = createContext<BookmarksContextValue | null>(null);

/**
 * Knows which listings the signed-in person has saved, so every bookmark
 * button on the page shows the right state.
 */
export function BookmarksProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  // Re-read on every navigation: logging in or out moves to another page
  // without a full reload, and the saved set belongs to whoever is signed in.
  useEffect(() => {
    let cancelled = false;
    fetch("/api/me/bookmarks", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { ids: [] }))
      .then((data: { ids: string[] }) => {
        if (!cancelled) {
          setIds(new Set(data.ids));
          setReady(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [pathname]);

  const toggle = useCallback(
    async (listingId: string) => {
      if (busy.has(listingId)) return;
      setBusy((all) => new Set(all).add(listingId));
      // Show the change at once; put it back if the server says otherwise.
      const was = ids.has(listingId);
      setIds((all) => {
        const next = new Set(all);
        if (was) next.delete(listingId);
        else next.add(listingId);
        return next;
      });
      try {
        const result = await toggleBookmark(listingId);
        if (result.status === "signin") {
          setIds((all) => {
            const next = new Set(all);
            next.delete(listingId);
            return next;
          });
          router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
        } else if (result.status === "ok") {
          setIds((all) => {
            const next = new Set(all);
            if (result.bookmarked) next.add(listingId);
            else next.delete(listingId);
            return next;
          });
        }
      } catch {
        setIds((all) => {
          const next = new Set(all);
          if (was) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
      } finally {
        setBusy((all) => {
          const next = new Set(all);
          next.delete(listingId);
          return next;
        });
      }
    },
    [busy, ids, pathname, router]
  );

  return (
    <BookmarksContext.Provider
      value={{ ready, isBookmarked: (id) => ids.has(id), toggle, pending: (id) => busy.has(id) }}
    >
      {children}
    </BookmarksContext.Provider>
  );
}

export function useBookmarks(): BookmarksContextValue {
  const value = useContext(BookmarksContext);
  if (!value) throw new Error("useBookmarks must be used inside BookmarksProvider");
  return value;
}
