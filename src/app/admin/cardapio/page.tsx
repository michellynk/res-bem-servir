import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Cardápio" };

export default function Page() {
  return (
    <ComingSoon title="Cardápio" stage="Etapa 2">
      Aqui a gerente vai montar, publicar e imprimir o cardápio da semana, editar o modelo e os
      preços das marmitas.
    </ComingSoon>
  );
}
