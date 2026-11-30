import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // Em CI/build sem banco, usa um valor de exemplo: só `migrate`/`seed` precisam de conexão real.
    url: process.env.DATABASE_URL ?? "postgresql://rbs:rbs@localhost:5432/rbs",
  },
});
