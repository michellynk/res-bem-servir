import { requirePanelUser } from "@/server/auth/session";
import { SignOutButton } from "./sign-out-button";

/** Mostra a usuária logada. Também garante o acesso: sem sessão válida, redireciona ao login. */
export async function UserMenu() {
  const user = await requirePanelUser();
  return (
    <div className="flex items-center gap-3">
      <span className="text-muted-foreground hidden text-sm sm:inline">
        Olá, <strong className="text-foreground">{user.name}</strong>
      </span>
      <SignOutButton />
    </div>
  );
}
