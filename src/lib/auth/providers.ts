import CredentialsProvider from "next-auth/providers/credentials";
import LineProvider from "next-auth/providers/line";
import TwitterProvider from "next-auth/providers/twitter";
import type { NextAuthOptions } from "next-auth";
import { z } from "zod";

import { upsertMockUser } from "@/lib/data/repository";
import type { LoginMethod } from "@/lib/types";

const credentialsSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  role: z.enum(["USER", "ADMIN"]).default("USER"),
});

export interface AuthProviderAdapter {
  getProvider(): NextAuthOptions["providers"][number] | null;
  getLoginMethod(): LoginMethod;
}

class XAuthProvider implements AuthProviderAdapter {
  getProvider() {
    if (!process.env.X_CLIENT_ID || !process.env.X_CLIENT_SECRET) return null;
    return TwitterProvider({
      clientId: process.env.X_CLIENT_ID,
      clientSecret: process.env.X_CLIENT_SECRET,
      version: "2.0",
    });
  }

  getLoginMethod(): LoginMethod {
    return {
      id: "x",
      label: "Xでログイン",
      type: "oauth",
      enabled: Boolean(process.env.X_CLIENT_ID && process.env.X_CLIENT_SECRET),
      description: "議論参加の第一候補。話題との接続が自然です。",
    };
  }
}

class LineAuthProvider implements AuthProviderAdapter {
  getProvider() {
    if (!process.env.LINE_CLIENT_ID || !process.env.LINE_CLIENT_SECRET) return null;
    return LineProvider({
      clientId: process.env.LINE_CLIENT_ID,
      clientSecret: process.env.LINE_CLIENT_SECRET,
    });
  }

  getLoginMethod(): LoginMethod {
    return {
      id: "line",
      label: "LINEでログイン",
      type: "oauth",
      enabled: Boolean(process.env.LINE_CLIENT_ID && process.env.LINE_CLIENT_SECRET),
      description: "X未接続時の参加導線。",
    };
  }
}

class MockAuthProvider implements AuthProviderAdapter {
  getProvider() {
    if (process.env.MOCK_AUTH_ENABLED === "false") return null;

    return CredentialsProvider({
      name: "Mock Login",
      credentials: {
        name: { label: "Name", type: "text" },
        email: { label: "Email", type: "email" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const user = await upsertMockUser(parsed.data);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          provider: "mock",
        };
      },
    });
  }

  getLoginMethod(): LoginMethod {
    return {
      id: "mock",
      label: "Mock Login",
      type: "mock",
      enabled: process.env.MOCK_AUTH_ENABLED !== "false",
      description: "API未接続でもデモを止めない開発用ログイン。",
    };
  }
}

const adapters: AuthProviderAdapter[] = [new XAuthProvider(), new LineAuthProvider(), new MockAuthProvider()];

export function getAuthProviders(): NextAuthOptions["providers"] {
  return adapters.map((adapter) => adapter.getProvider()).filter(Boolean) as NextAuthOptions["providers"];
}

export function getLoginMethods(): LoginMethod[] {
  return adapters.map((adapter) => adapter.getLoginMethod());
}
