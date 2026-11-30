import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type CurrentUser = { id: string; name: string; email: string; role: string };

/** Papéis que podem usar o painel. Hoje só a gerente (ADMIN, RN-62). */
const PANEL_ROLES = new Set(["ADMIN"]);

export function canAccessPanel(role: string | null | undefined): boolean {
  return !!role && PANEL_ROLES.has(role);
}

/**
 * Camada de acesso (DAL): confere a sessão no servidor e devolve a usuária.
 * Usar em toda página, Server Action e rota do painel. O proxy é só uma checagem rápida.
 */
export async function requirePanelUser(): Promise<CurrentUser> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const { id, name, email, role } = session.user as typeof session.user & { role?: string };
  if (!canAccessPanel(role)) redirect("/login?erro=sem-permissao");

  return { id, name, email, role: role! };
}
