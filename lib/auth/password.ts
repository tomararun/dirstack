import bcrypt from "bcryptjs";
import { z } from "zod";

const ROUNDS = 12;

// bcrypt only looks at the first 72 bytes, so longer passwords are refused
// rather than silently truncated.
export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Use at most 72 characters.");

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, ROUNDS);
}

export function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// Compared against when no user matches, so a missing account takes as long
// to reject as a wrong password and response time does not reveal which.
const DUMMY_HASH = bcrypt.hashSync("timing-equaliser-not-a-real-password", ROUNDS);

export async function verifyPasswordOrDummy(
  password: string,
  hash: string | null | undefined
): Promise<boolean> {
  if (!hash) {
    await bcrypt.compare(password, DUMMY_HASH);
    return false;
  }
  return verifyPassword(password, hash);
}
