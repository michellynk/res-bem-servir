import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Pedidos" };

export default function Page() {
  return (
    <ComingSoon title="Pedidos" stage="Etapa 4">
      Aqui vai ficar o kanban de pedidos de marmita (Para fazer → Em preparação → Finalizado) e a
      impressão dos pedidos.
    </ComingSoon>
  );
}
