import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UtensilsCrossed } from "lucide-react";
import { AdminNav } from "@/components/admin/admin-nav";
import { UserMenu } from "@/components/admin/user-menu";

export const metadata: Metadata = {
  title: { default: "Painel", template: "%s | Painel RBS" },
  robots: { index: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      <aside className="bg-card border-b md:w-60 md:shrink-0 md:border-r md:border-b-0">
        <div className="flex h-14 items-center gap-2 px-4 font-semibold">
          <UtensilsCrossed className="text-primary size-5" aria-hidden />
          <Link href="/admin">Painel RBS</Link>
        </div>
        <AdminNav className="overflow-x-auto px-2 pb-2 md:flex-col md:overflow-visible" />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center justify-end border-b px-4">
          <Suspense fallback={<span className="text-muted-foreground text-sm">Carregando…</span>}>
            <UserMenu />
          </Suspense>
        </header>
        <main className="flex-1 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
