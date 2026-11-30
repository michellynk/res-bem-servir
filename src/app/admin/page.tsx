import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { navItems } from "@/components/admin/nav-items";
import { requirePanelUser } from "@/server/auth/session";
import { getAllSettings } from "@/server/settings/settings";

export const metadata: Metadata = { title: "Início" };

export default function AdminHome() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Início</h1>
        <p className="text-muted-foreground">Bem-vinda ao painel do RBS – Refeições Bem Servir.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {navItems.slice(1).map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="group">
            <Card className="group-hover:border-primary h-full transition-colors">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Icon className="text-primary size-5" aria-hidden />
                  {label}
                </CardTitle>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>

      <Suspense fallback={<p className="text-muted-foreground text-sm">Carregando horários…</p>}>
        <CurrentHours />
      </Suspense>
    </div>
  );
}

/** Resumo dos horários configurados (lidos do banco, com padrões de src/server/settings/defaults.ts). */
async function CurrentHours() {
  await requirePanelUser();
  const s = await getAllSettings();
  const rows: [string, string][] = [
    ["Restaurante", `${s["business.hours.open"]} às ${s["business.hours.close"]}`],
    ["Atendimento do bot", `${s["bot.hours.open"]} às ${s["bot.hours.close"]}`],
    ["Pedidos com entrega até", s["delivery.cutoff.time"]],
    ["Entregas até", s["delivery.until"]],
    [
      "Horário limite geral de pedidos",
      s["orders.cutoff.enabled"] ? s["orders.cutoff.time"] : "Desligado",
    ],
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Horários em uso</CardTitle>
        <CardDescription>Poderão ser alterados em Configurações.</CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          {rows.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
