import { Construction } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/** Página provisória para módulos das próximas etapas. */
export function ComingSoon({
  title,
  stage,
  children,
}: {
  title: string;
  stage: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Construction className="text-primary size-5" aria-hidden />
            Em construção · {stage}
          </CardTitle>
          <CardDescription>{children}</CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}
