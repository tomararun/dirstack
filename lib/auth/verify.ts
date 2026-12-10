import { prisma } from "@/lib/db/prisma";
import { consumeToken } from "./tokens";

/** Used by the /verify-email page. Returns whether the link was valid. */
export async function verifyEmailToken(token: string): Promise<boolean> {
  const userId = await consumeToken(token, "VERIFY_EMAIL");
  if (!userId) return false;
  await prisma.user.update({ where: { id: userId }, data: { emailVerified: new Date() } });
  return true;
}
