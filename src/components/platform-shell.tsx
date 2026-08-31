import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Store } from "lucide-react";

import { Button } from "@/components/ui/button";

export function PlatformShell({
  children,
  area,
  action,
  wide = false,
}: {
  children: ReactNode;
  area?: string;
  action?: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="min-h-screen bg-brand-surface font-body text-brand-ink">
      <header className="border-b border-brand-line bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="Lojora — início">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-ink text-primary-foreground">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-bold">Lojora</span>
            {area && (
              <span className="hidden border-l border-brand-line pl-3 text-xs uppercase text-muted-foreground sm:inline">
                {area}
              </span>
            )}
          </Link>

          <div className="flex items-center gap-2">
            {action}
            <Button variant="ghost" size="icon" className="sm:hidden" aria-label="Menu">
              <Menu />
            </Button>
          </div>
        </div>
      </header>

      <main className={wide ? "mx-auto w-full max-w-7xl px-4 py-8 sm:px-6" : "mx-auto w-full max-w-6xl px-4 py-8 sm:px-6"}>
        {children}
      </main>

      <footer className="border-t border-brand-line bg-background">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span className="font-display font-bold text-brand-ink">Lojora</span>
          <span>Sua loja, sua marca, seu crescimento.</span>
        </div>
      </footer>
    </div>
  );
}