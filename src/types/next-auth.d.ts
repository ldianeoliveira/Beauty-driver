import type { Role } from "@/lib/types";
import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface User {
    role: Role;
    salonId?: string;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      salonId?: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: Role;
    salonId?: string;
  }
}
