import { describe, expect, it } from "vitest";
import { easterSunday, nationalHolidays } from "./holidays";

describe("feriados nacionais (RN-02, RN-03)", () => {
  it("calcula a Páscoa corretamente", () => {
    expect(easterSunday(2025)).toBe("2025-04-20");
    expect(easterSunday(2026)).toBe("2026-04-05");
    expect(easterSunday(2027)).toBe("2027-03-28");
    expect(easterSunday(2028)).toBe("2028-04-16");
  });

  it("lista os 10 feriados nacionais de 2026 em ordem", () => {
    const list = nationalHolidays(2026);
    expect(list).toHaveLength(10);
    expect(list.map((h) => h.date)).toEqual([
      "2026-01-01",
      "2026-04-03", // Paixão de Cristo
      "2026-04-21",
      "2026-05-01",
      "2026-09-07",
      "2026-10-12",
      "2026-11-02",
      "2026-11-15",
      "2026-11-20",
      "2026-12-25",
    ]);
  });

  it("inclui o Dia da Consciência Negra (Lei 14.759/2023)", () => {
    expect(nationalHolidays(2027)).toContainEqual({
      date: "2027-11-20",
      name: "Dia Nacional de Zumbi e da Consciência Negra",
    });
  });

  it("não inclui pontos facultativos (Carnaval, Corpus Christi)", () => {
    const dates = nationalHolidays(2026).map((h) => h.date);
    expect(dates).not.toContain("2026-02-17"); // Carnaval
    expect(dates).not.toContain("2026-06-04"); // Corpus Christi
  });
});
