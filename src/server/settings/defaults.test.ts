import { describe, expect, it } from "vitest";
import { isSettingKey, resolveSetting, settingKeys, validateSetting } from "./defaults";

describe("configurações", () => {
  it("todos os padrões são válidos para o próprio schema", () => {
    for (const key of settingKeys) {
      expect(() => validateSetting(key, resolveSetting(key, undefined))).not.toThrow();
    }
  });

  it("usa os padrões definidos com a gerente", () => {
    expect(resolveSetting("orders.cutoff.enabled", undefined)).toBe(false); // RN-35
    expect(resolveSetting("orders.cutoff.time", undefined)).toBe("13:00"); // RN-35
    expect(resolveSetting("orders.maxMeatChoices", undefined)).toBe(2); // RN-70
    expect(resolveSetting("delivery.cutoff.time", undefined)).toBe("11:30"); // RN-75
    expect(resolveSetting("delivery.until", undefined)).toBe("12:00"); // RN-06
    expect(resolveSetting("bot.hours.open", undefined)).toBe("10:00"); // RN-82
    expect(resolveSetting("business.hours.open", undefined)).toBe("11:00"); // RN-05
    expect(resolveSetting("broadcast.weekly.weekday", undefined)).toBe(1); // RN-27: segunda
    expect(resolveSetting("broadcast.weekly.time", undefined)).toBe("10:00"); // RN-27
  });

  it("usa o valor salvo quando ele é válido", () => {
    expect(resolveSetting("orders.cutoff.time", "12:30")).toBe("12:30");
    expect(resolveSetting("orders.cutoff.enabled", true)).toBe(true);
  });

  it("volta para o padrão quando o valor salvo é inválido", () => {
    expect(resolveSetting("orders.cutoff.time", "25:00")).toBe("13:00");
    expect(resolveSetting("orders.maxMeatChoices", "dois")).toBe(2);
  });

  it("recusa valores inválidos ao salvar", () => {
    expect(() => validateSetting("delivery.cutoff.time", "11h30")).toThrow(/HH:MM/);
    expect(() => validateSetting("broadcast.weekly.weekday", 6)).toThrow(); // sábado não
  });

  it("reconhece apenas chaves conhecidas", () => {
    expect(isSettingKey("orders.cutoff.time")).toBe(true);
    expect(isSettingKey("qualquer.coisa")).toBe(false);
  });
});
