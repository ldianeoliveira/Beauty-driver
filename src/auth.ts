import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { authConfig } from "@/auth.config";
import { getUserByEmail } from "@/lib/repositories/users";
import { getSalonByUserId } from "@/lib/repositories/salons";

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      authorize: async (credentials) => {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = getUserByEmail(email);
        if (!user) return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        let salonId: string | undefined;
        if (user.role === "SALON") {
          const salon = getSalonByUserId(user.id);
          if (!salon || !salon.active) return null;
          salonId = salon.id;
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          salonId,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.salonId = user.salonId;
      }
      return token;
    },
  },
});
