import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Feedbacks" };

export default function Page() {
  return (
    <ComingSoon title="Feedbacks" stage="Etapa 5">
      Aqui vão aparecer as solicitações, os elogios e as reclamações enviados pelos clientes.
    </ComingSoon>
  );
}
