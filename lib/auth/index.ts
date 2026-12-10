import NextAuth from "next-auth";
import type { Provider } from "next-auth/providers";
import type { Adapter } from "next-auth/adapters";
import Credentials from "next-auth/providers/credentials";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { z } from "zod";
import { prisma } from "@/lib/db/prisma";
import { authConfig } from "./config";
import { verifyPasswordOrDummy } from "./password";

const credentialsSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(200),
});

// Google and GitHub switch on only when their keys are configured:
// AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET and AUTH_GITHUB_ID / AUTH_GITHUB_SECRET.
const oauth: { id: string; name: string; provider: Provider }[] = [];
if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  oauth.push({ id: "google", name: "Google", provider: Google });
}
if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
  oauth.push({ id: "github", name: "GitHub", provider: GitHub });
}

/** The OAuth providers that are configured, for rendering sign-in buttons. */
export const oauthProviders = oauth.map(({ id, name }) => ({ id, name }));

// Emails are stored lower-cased; the stock adapter matches them exactly.
// Google and GitHub only hand over verified addresses, so OAuth-created
// accounts start out verified.
const baseAdapter = PrismaAdapter(prisma);
const adapter: Adapter = {
  ...baseAdapter,
  getUserByEmail: (email) => baseAdapter.getUserByEmail!(email.toLowerCase()),
  createUser: (user) =>
    baseAdapter.createUser!({
      ...user,
      email: user.email.toLowerCase(),
      emailVerified: user.emailVerified ?? new Date(),
    }),
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter,
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        const ok = await verifyPasswordOrDummy(password, user?.passwordHash);
        if (!user || !ok) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: user.role,
          sessionVersion: user.sessionVersion,
          emailVerified: user.emailVerified,
        };
      },
    }),
    ...oauth.map((o) => o.provider),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user }) {
      if (user) {
        // Signing in: copy what the session needs onto the token.
        const signedIn = user as typeof user & { emailVerified?: Date | null };
        token.id = signedIn.id!;
        token.role = signedIn.role ?? "USER";
        token.sessionVersion = signedIn.sessionVersion ?? 0;
        token.emailVerified = Boolean(signedIn.emailVerified);
        return token;
      }

      // Every later check re-reads the user, so a role change applies at
      // once, and a deleted account or a password change ends the session.
      if (!token.id) return null;
      const current = await prisma.user.findUnique({
        where: { id: token.id },
        select: {
          name: true,
          email: true,
          image: true,
          role: true,
          sessionVersion: true,
          emailVerified: true,
        },
      });
      if (!current || current.sessionVersion !== (token.sessionVersion ?? 0)) return null;

      token.name = current.name;
      token.email = current.email;
      token.picture = current.image;
      token.role = current.role;
      token.emailVerified = Boolean(current.emailVerified);
      return token;
    },
  },
});
