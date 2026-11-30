import type { Metadata } from "next";
import { ComingSoon } from "@/components/admin/coming-soon";

export const metadata: Metadata = { title: "Chatbot" };

export default function Page() {
  return (
    <ComingSoon title="Chatbot" stage="Etapa 6">
      Aqui a gerente vai editar os textos do bot e acompanhar as conversas e o envio semanal do
      cardápio.
    </ComingSoon>
  );
}
