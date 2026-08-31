import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useCart } from "@/lib/store-ui";
import { useStore } from "./store-context";
import type { StoreCategory, StoreTenant } from "./types";

type MenuLink = { label: string; href?: string; categorySlug?: string };

export function StoreHeader({
  tenant,
  categories,
  menu,
}: {
  tenant: StoreTenant;
  categories: StoreCategory[];
  menu?: MenuLink[] | undefined;
}) {
  const cart = useCart();
  const { openCart, toggleSearch, searchOpen, closeSearch, store } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [term, setTerm] = useState("");

  const links: MenuLink[] =
    menu && menu.length ? menu : categories.slice(0, 6).map((c) => ({ label: c.name, categorySlug: c.slug }));

  const results = term.trim().length > 1
    ? store.products.filter((p) => p.title.toLowerCase().includes(term.trim().toLowerCase())).slice(0, 6)
    : [];

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/10 bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex flex-1 items-center gap-3">
          <button
            type="button"
            aria-label="Abrir menu"
            className="md:hidden"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" strokeWidth={1.4} />
          </button>
          <button
            type="button"
            aria-label="Buscar"
            className="hidden md:block"
            onClick={toggleSearch}
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.4} />
          </button>
        </div>

        <Link
          to="/$slug"
          params={{ slug: tenant.slug }}
          className="flex items-center gap-2"
          aria-label={tenant.name}
        >
          {tenant.logo_url ? (
            <img src={tenant.logo_url} alt={tenant.name} className="h-8 w-auto" />
          ) : (
            <span className="font-heading text-lg font-semibold uppercase tracking-[0.42em]">{tenant.name}</span>
          )}
        </Link>

        <div className="flex flex-1 items-center justify-end gap-4">
          <Link to="/auth" aria-label="Minha conta" className="hidden md:block">
            <User className="h-[18px] w-[18px]" strokeWidth={1.4} />
          </Link>
          <button type="button" aria-label="Abrir sacola" onClick={openCart} className="relative">
            <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
            {cart.count > 0 ? (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-foreground px-1 text-[9px] font-bold text-background">
                {cart.count}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <nav className="hidden border-t border-foreground/5 md:block">
        <ul className="mx-auto flex max-w-7xl items-center justify-center gap-8 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-foreground/70">
          {links.map((l) =>
            l.categorySlug ? (
              <li key={l.label}>
                <Link
                  to="/$slug/categoria/$category"
                  params={{ slug: tenant.slug, category: l.categorySlug }}
                  className="transition-colors hover:text-foreground"
                >
                  {l.label}
                </Link>
              </li>
            ) : (
              <li key={l.label}>
                <a href={l.href ?? "#"} className="transition-colors hover:text-foreground">
                  {l.label}
                </a>
              </li>
            ),
          )}
        </ul>
      </nav>

      {searchOpen ? (
        <div className="border-t border-foreground/10 bg-background">
          <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
            <div className="flex items-center gap-3 border-b border-foreground/20 pb-2">
              <Search className="h-4 w-4 text-foreground/50" strokeWidth={1.4} />
              <input
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="Buscar produtos"
                aria-label="Buscar produtos"
                className="w-full bg-transparent text-sm outline-none"
              />
              <button type="button" aria-label="Fechar busca" onClick={closeSearch}>
                <X className="h-4 w-4" strokeWidth={1.4} />
              </button>
            </div>
            <ul className="mt-4 space-y-3">
              {results.map((p) => (
                <li key={p.id}>
                  <Link
                    to="/$slug/produto/$product"
                    params={{ slug: tenant.slug, product: p.slug }}
                    onClick={closeSearch}
                    className="text-sm text-foreground/75 hover:text-foreground"
                  >
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            aria-label="Fechar menu"
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[82%] max-w-xs bg-background p-6">
            <div className="flex items-center justify-between">
              <span className="font-heading text-sm font-semibold uppercase tracking-[0.3em]">{tenant.name}</span>
              <button type="button" aria-label="Fechar" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" strokeWidth={1.4} />
              </button>
            </div>
            <ul className="mt-8 space-y-4 text-[12px] font-semibold uppercase tracking-[0.2em]">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    to="/$slug/categoria/$category"
                    params={{ slug: tenant.slug, category: c.slug }}
                    onClick={() => setMobileOpen(false)}
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/auth" onClick={() => setMobileOpen(false)}>
                  Minha conta
                </Link>
              </li>
            </ul>
          </div>
        </div>
      ) : null}
    </header>
  );
}
