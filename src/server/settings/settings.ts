import "server-only";
import { db } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import {
  resolveSetting,
  settingKeys,
  validateSetting,
  type SettingKey,
  type SettingValue,
} from "./defaults";

/** Lê uma configuração (valor salvo pela gerente ou o padrão). */
export async function getSetting<K extends SettingKey>(key: K): Promise<SettingValue<K>> {
  const row = await db.setting.findUnique({ where: { key } });
  return resolveSetting(key, row?.value);
}

/** Lê todas as configurações de uma vez (ex.: tela de Configurações). */
export async function getAllSettings(): Promise<{ [K in SettingKey]: SettingValue<K> }> {
  const rows = await db.setting.findMany();
  const stored = new Map(rows.map((r) => [r.key, r.value]));
  return Object.fromEntries(
    settingKeys.map((key) => [key, resolveSetting(key, stored.get(key))]),
  ) as { [K in SettingKey]: SettingValue<K> };
}

/** Salva uma configuração depois de validar. */
export async function setSetting<K extends SettingKey>(key: K, value: unknown): Promise<void> {
  const valid = validateSetting(key, value) as Prisma.InputJsonValue;
  await db.setting.upsert({
    where: { key },
    create: { key, value: valid },
    update: { value: valid },
  });
}
