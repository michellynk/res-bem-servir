import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Configurações" };

export default function Page() {
  return (
    <ComingSoon title="Configurações" stage="Etapas 2 a 6">
      Aqui vão ficar os horários (funcionamento, bot, limite de pedidos e entrega), o envio semanal
      e os bairros atendidos.
    </ComingSoon>
  );
}
