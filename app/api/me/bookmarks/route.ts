import { NextResponse } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { getSessionUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

// GET /api/me/bookmarks -> { ids: [...] } for the signed-in user, [] otherwise.
export async function GET() {
  const user = await getSessionUser();
  const ids = user
    ? (await prisma.bookmark.findMany({ where: { userId: user.id }, select: { listingId: true } })).map(
        (b) => b.listingId
      )
    : [];
  return NextResponse.json({ ids }, { headers: { "Cache-Control": "private, no-store" } });
}
