import type { DefaultSession } from "next-auth";
import type { Role } from "@/db/schema";

declare module "next-auth" {
  interface User {
    role: Role;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}

// next-auth v5 re-exports JWT from @auth/core, so augment both entry points.
declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
  }
}
