import type { NextAuthOptions } from "next-auth";
import { getAuthProviders } from "@/lib/auth/providers";

export const authOptions: NextAuthOptions = {
  providers: getAuthProviders(),
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = ((user as { role?: "USER" | "ADMIN" }).role || "USER") as "USER" | "ADMIN";
        token.provider = (user as { provider?: "x" | "line" | "mock" }).provider;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "USER" | "ADMIN") || "USER";
        session.user.provider = token.provider as "x" | "line" | "mock" | undefined;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || "dev-secret",
};
