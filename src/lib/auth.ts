import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

/**
 * Autenticação (ADR-004): login por e-mail e senha.
 * Cadastro público desligado: a conta da gerente é criada pelo seed (RN-62).
 */
export const auth = betterAuth({
  appName: "RBS – Refeições Bem Servir",
  secret: env.AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "ADMIN", input: false },
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 dias: a gerente não precisa logar todo dia no caixa
    updateAge: 60 * 60 * 24,
  },
  rateLimit: { enabled: true, window: 60, max: 10 },
  plugins: [nextCookies()],
});
