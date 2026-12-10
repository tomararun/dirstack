import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth/config";

// First line of defence only: it reads the session cookie without touching
// the database. Protected pages check again on the server (requireUser /
// requireAdmin), which also catches revoked sessions and role changes.
export default NextAuth(authConfig).auth;

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*"],
};
