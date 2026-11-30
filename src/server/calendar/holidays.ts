import { addDays, type IsoDate } from "@/server/menu/week-period";

/**
 * Feriados nacionais (RN-02, RN-03).
 *
 * Calculados localmente, sem depender de API externa (ADR-009).
 * Fontes: Lei 662/1949, Lei 6.802/1980 e Lei 14.759/2023 (Consciência Negra).
 *
 * Carnaval e Corpus Christi são pontos facultativos (não feriados nacionais).
 * Feriados estaduais, municipais e folgas são cadastrados pela gerente (RN-03, RN-04).
 */

export type Holiday = { date: IsoDate; name: string };

const FIXED: ReadonlyArray<[month: number, day: number, name: string]> = [
  [1, 1, "Confraternização Universal"],
  [4, 21, "Tiradentes"],
  [5, 1, "Dia do Trabalho"],
  [9, 7, "Independência do Brasil"],
  [10, 12, "Nossa Senhora Aparecida"],
  [11, 2, "Finados"],
  [11, 15, "Proclamação da República"],
  [11, 20, "Dia Nacional de Zumbi e da Consciência Negra"],
  [12, 25, "Natal"],
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano). */
export function easterSunday(year: number): IsoDate {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return `${year}-${pad(month)}-${pad(day)}` as IsoDate;
}

/** Feriados nacionais do ano, em ordem de data. */
export function nationalHolidays(year: number): Holiday[] {
  const fixed = FIXED.map(([m, d, name]) => ({
    date: `${year}-${pad(m)}-${pad(d)}` as IsoDate,
    name,
  }));
  const goodFriday = { date: addDays(easterSunday(year), -2), name: "Paixão de Cristo" };
  return [...fixed, goodFriday].sort((x, y) => x.date.localeCompare(y.date));
}
