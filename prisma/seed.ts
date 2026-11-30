/**
 * Dados iniciais (Etapa 1). Pode rodar várias vezes: não duplica nada.
 *   npm run db:seed
 *
 * Cria:
 *  - a conta da gerente (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD / SEED_ADMIN_NAME no .env);
 *  - o modelo do cardápio igual ao cardápio impresso atual (docs/referencias/cardapio-exemplo.jpg);
 *  - os tamanhos de marmita (preço 0 até a gerente cadastrar — RN-39);
 *  - os feriados nacionais do ano atual e do próximo (RN-03).
 */
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import { hashPassword } from "better-auth/crypto";
import { PrismaClient, SectionKind } from "../src/generated/prisma/client";
import { nationalHolidays } from "../src/server/calendar/holidays";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function seedManager() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME?.trim() || "Gerente";

  if (!email || !password) {
    console.warn(
      "⚠️  SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD não definidos: conta da gerente não criada.",
    );
    return;
  }
  if (password.length < 8)
    throw new Error("SEED_ADMIN_PASSWORD precisa ter pelo menos 8 caracteres.");

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`✔ Gerente já existe: ${email}`);
    return;
  }

  const userId = randomUUID();
  await db.user.create({
    data: {
      id: userId,
      name,
      email,
      emailVerified: true,
      role: "ADMIN",
      accounts: {
        create: {
          id: randomUUID(),
          accountId: userId,
          providerId: "credential",
          password: await hashPassword(password),
        },
      },
    },
  });
  console.log(`✔ Gerente criada: ${email}`);
}

async function seedMenuTemplate() {
  if (await db.menuTemplate.findFirst({ where: { isDefault: true } })) {
    console.log("✔ Modelo do cardápio já existe");
    return;
  }

  const sections: { name: string; kind: SectionKind; fixed: string[] }[] = [
    { name: "CARNES", kind: SectionKind.CHOICE, fixed: ["BIFE ou FILÉ de FRANGO"] },
    { name: "COMPLEMENTOS", kind: SectionKind.INCLUDED, fixed: ["ARROZ – FEIJÃO"] },
    { name: "SALADAS", kind: SectionKind.SEPARATE, fixed: ["SALADAS VARIADAS"] },
  ];

  await db.menuTemplate.create({
    data: {
      title: "RBS – REFEIÇÕES BEM SERVIR",
      footerNote: "OBS.: Na falta de produtos no mercado, o cardápio poderá sofrer alterações.",
      isDefault: true,
      sections: {
        create: sections.map((s, i) => ({
          name: s.name,
          kind: s.kind,
          sortOrder: i + 1,
          fixedItems: { create: s.fixed.map((name, j) => ({ name, sortOrder: j + 1 })) },
        })),
      },
    },
  });
  console.log("✔ Modelo do cardápio criado (Carnes, Complementos, Saladas)");
}

async function seedSizes() {
  for (const [i, name] of ["Pequena", "Grande"].entries()) {
    await db.marmitaSize.upsert({
      where: { name },
      create: { name, priceCents: 0, sortOrder: i + 1 },
      update: {},
    });
  }
  console.log("✔ Tamanhos de marmita: Pequena, Grande (preços a cadastrar no painel)");
}

async function seedHolidays() {
  const year = new Date().getFullYear();
  const holidays = [...nationalHolidays(year), ...nationalHolidays(year + 1)];
  for (const h of holidays) {
    const date = new Date(`${h.date}T00:00:00Z`);
    await db.holiday.upsert({
      where: { date },
      create: { date, name: h.name, source: "NATIONAL" },
      update: {},
    });
  }
  console.log(`✔ Feriados nacionais de ${year} e ${year + 1}: ${holidays.length}`);
}

async function main() {
  await seedManager();
  await seedMenuTemplate();
  await seedSizes();
  await seedHolidays();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
