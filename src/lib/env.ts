import "server-only";
import { z } from "zod";

/**
 * Variáveis de ambiente validadas na inicialização (ADR-008).
 * Se faltar alguma obrigatória, o app não sobe e a mensagem diz qual é.
 * Lista e explicação de cada variável: .env.example
 */
const schema = z.object({
  DATABASE_URL: z.url({ message: "DATABASE_URL deve ser uma URL do PostgreSQL" }),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET precisa ter pelo menos 32 caracteres"),
  /** URL pública do site (ex.: https://rbs.com.br). Em desenvolvimento, http://localhost:3000. */
  BETTER_AUTH_URL: z.url().optional(),

  // WhatsApp e Pix só passam a ser obrigatórios na Etapa 6 (chatbot).
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().optional(),
  WHATSAPP_APP_SECRET: z.string().optional(),
  WHATSAPP_WEBHOOK_VERIFY_TOKEN: z.string().optional(),
  PIX_KEY: z.string().optional(),
  PIX_RECEIVER_NAME: z.string().optional(),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map((i) => `  - ${i.path.join(".")}: ${i.message}`);
  throw new Error(`Variáveis de ambiente inválidas (veja .env.example):\n${problems.join("\n")}`);
}

export const env = parsed.data;
