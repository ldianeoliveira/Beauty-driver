import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/lib/types";

/**
 * Edge-safe config used by middleware. It must not import anything that touches
 * the database (node:sqlite is Node.js-only), so the Credentials provider with
 * its real `authorize` implementation is added separately in `src/auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;

      if (pathname.startsWith("/admin")) {
        return isLoggedIn && auth.user.role === "ADMIN";
      }
      if (pathname.startsWith("/salon")) {
        return isLoggedIn && auth.user.role === "SALON";
      }
      return true;
    },
    // Runs on every request (including in the edge middleware), so it must only
    // read fields already present on the decrypted token — no database access.
    session({ session, token }) {
      session.user.id = token.sub!;
      session.user.role = token.role as Role;
      session.user.salonId = token.salonId as string | undefined;
      return session;
    },
  },
} satisfies NextAuthConfig;
