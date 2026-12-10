import type { NextAuthConfig } from "next-auth";

// Edge-safe part of the auth setup. The middleware imports only this file, so
// nothing here may touch Prisma or Node APIs. The full setup (providers that
// hit the database, the session re-check) is in ./index.ts.

/** Paths that need a signed-in user. Pages re-check on the server as well. */
const PROTECTED = ["/dashboard", "/admin"];

export const authConfig = {
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    // Only checks that someone is signed in. The admin role is checked by the
    // admin pages themselves (requireAdmin), against the database: the role
    // in the cookie can be out of date.
    authorized({ auth, request }) {
      const { pathname, search } = request.nextUrl;
      const needsAuth = PROTECTED.some((p) => pathname === p || pathname.startsWith(`${p}/`));
      if (!needsAuth || auth?.user) return true;

      const login = new URL("/login", request.nextUrl);
      login.searchParams.set("callbackUrl", `${pathname}${search}`);
      return Response.redirect(login);
    },
    jwt({ token }) {
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.emailConfirmed = token.emailVerified ?? false;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
