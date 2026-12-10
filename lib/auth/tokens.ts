import { createHash, randomBytes } from "crypto";
import type { AuthTokenType } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";

const LIFETIME_MS: Record<AuthTokenType, number> = {
  VERIFY_EMAIL: 24 * 60 * 60 * 1000,
  RESET_PASSWORD: 60 * 60 * 1000,
};

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Issues a single-use token and returns the raw value to put in the email
 * link. Any earlier token of the same type for this user stops working.
 */
export async function issueToken(userId: string, type: AuthTokenType): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, type } }),
    prisma.authToken.create({
      data: {
        userId,
        type,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + LIFETIME_MS[type]),
      },
    }),
  ]);
  return token;
}

/** Returns the owning user id if the token is valid, without using it up. */
export async function peekToken(token: string, type: AuthTokenType): Promise<string | null> {
  if (!token) return null;
  const row = await prisma.authToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!row || row.type !== type || row.expiresAt < new Date()) return null;
  return row.userId;
}

/**
 * Uses up a token. Returns the owning user id, or null if the token is
 * unknown, expired, of another type, or was already used.
 */
export async function consumeToken(token: string, type: AuthTokenType): Promise<string | null> {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = await prisma.authToken.findUnique({ where: { tokenHash } });
  if (!row || row.type !== type) return null;

  // deleteMany so that two concurrent uses cannot both succeed.
  const { count } = await prisma.authToken.deleteMany({ where: { tokenHash } });
  if (count === 0 || row.expiresAt < new Date()) return null;
  return row.userId;
}
