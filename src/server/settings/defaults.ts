import { z } from "zod";

/**
 * Configurações editáveis no painel, com valor padrão e validação.
 *
 * ➜ Para mudar um valor PADRÃO, altere aqui.
 * ➜ A gerente muda o valor EM USO pelo painel (Configurações); ele fica na tabela `Setting`.
 *
 * Mantenha em sincronia com a tabela "Onde alterar configurações"
 * (docs/ESTUDO_DE_NEGOCIO.md §6 e README).
 */

/** Horário no formato "HH:MM" (24h). */
export const timeOfDay = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use o formato HH:MM, ex.: 13:00");

/** Dia da semana ISO: 1 = segunda ... 5 = sexta (só dias úteis). */
const weekday = z.number().int().min(1).max(5);

export const settingDefinitions = {
  /** RN-05: horário de funcionamento do restaurante. */
  "business.hours.open": { schema: timeOfDay, default: "11:00" },
  "business.hours.close": { schema: timeOfDay, default: "14:00" },

  /** RN-82: horário de atendimento do bot. Fora dele, só aviso (RN-81). */
  "bot.hours.open": { schema: timeOfDay, default: "10:00" },
  "bot.hours.close": { schema: timeOfDay, default: "14:00" },

  /** RN-29: minutos que o bot fica pausado depois que a gerente responde pelo celular. */
  "bot.pauseAfterHumanMinutes": { schema: z.number().int().min(0).max(1440), default: 60 },

  /** RN-27: envio semanal do cardápio (dia útil e horário). */
  "broadcast.weekly.weekday": { schema: weekday, default: 1 },
  "broadcast.weekly.time": { schema: timeOfDay, default: "10:00" },

  /** RN-35: horário limite geral para pedidos do mesmo dia (desligado por padrão). */
  "orders.cutoff.enabled": { schema: z.boolean(), default: false },
  "orders.cutoff.time": { schema: timeOfDay, default: "13:00" },

  /** RN-70: máximo de carnes por marmita (vale para os dois tamanhos). */
  "orders.maxMeatChoices": { schema: z.number().int().min(1).max(10), default: 2 },

  /** RN-75: entrega ligada e horário limite para pedidos com entrega. */
  "delivery.enabled": { schema: z.boolean(), default: true },
  "delivery.cutoff.time": { schema: timeOfDay, default: "11:30" },

  /** RN-06: horário final das entregas. */
  "delivery.until": { schema: timeOfDay, default: "12:00" },
} as const;

export type SettingKey = keyof typeof settingDefinitions;
export type SettingValue<K extends SettingKey> = z.infer<(typeof settingDefinitions)[K]["schema"]>;

export const settingKeys = Object.keys(settingDefinitions) as SettingKey[];

export function isSettingKey(key: string): key is SettingKey {
  return key in settingDefinitions;
}

/**
 * Resolve o valor de uma configuração a partir do que está salvo no banco.
 * Se não houver valor salvo, ou se ele for inválido, usa o padrão.
 */
export function resolveSetting<K extends SettingKey>(key: K, stored: unknown): SettingValue<K> {
  const { schema, default: fallback } = settingDefinitions[key];
  if (stored === undefined || stored === null) return fallback as SettingValue<K>;
  const parsed = schema.safeParse(stored);
  return (parsed.success ? parsed.data : fallback) as SettingValue<K>;
}

/** Valida um valor antes de salvar. Lança erro com mensagem amigável se for inválido. */
export function validateSetting<K extends SettingKey>(key: K, value: unknown): SettingValue<K> {
  const result = settingDefinitions[key].schema.safeParse(value);
  if (!result.success) {
    throw new Error(`Valor inválido para "${key}": ${result.error.issues[0]?.message}`);
  }
  return result.data as SettingValue<K>;
}
