import { createFileRoute, Link, Outlet, notFound } from "@tanstack/react-router";
import { getStorefront } from "@/lib/storefront.functions";
import { CartProvider, TenantTheme, useCart, type ThemeSettings } from "@/lib/store-ui";
import { ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/loja/$slug")({
  loader: async ({ params }) => {
    const data = await getStorefront({ data: { slug: params.slug } });
    if (!data) throw notFound();
    return data;
  },
  errorComponent: () => (
    <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm text-muted-foreground">
      Não foi possível carregar esta loja.
    </div>
  ),
  notFoundComponent: () => (
    <div className="flex min-h-screen items-center justify-center p-6 text-center text-sm text-muted-foreground">
      Loja não encontrada.
    </div>
  ),
  head: ({ loaderData }) => {
    const tenant = loaderData?.tenant as
      | { name: string; description?: string | null; favicon_url?: string | null }
      | undefined;
    if (!tenant) return {};
    const description = tenant.description ?? `Conheça os produtos da loja ${tenant.name}.`;
    return {
      meta: [
        { title: tenant.name },
        { name: "description", content: description },
        { property: "og:title", content: tenant.name },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
      ],
      links: tenant.favicon_url
        ? [{ rel: "icon", href: tenant.favicon_url }]
        : [],
    };
  },
  component: StoreLayout,
});

function StoreLayout() {
  const data = Route.useLoaderData();
  const theme = (data.settings?.theme ?? null) as ThemeSettings | null;

  return (
    <TenantTheme theme={theme}>
      <CartProvider tenantSlug={data.tenant.slug}>
        <Header name={data.tenant.name} slug={data.tenant.slug} logo={data.tenant.logo_url} />
        <main className="mx-auto w-full max-w-6xl px-4 pb-20">
          <Outlet />
        </main>
        <footer className="border-t border-border py-10 text-center text-xs text-muted-foreground">
          <p>
            © {new Date().getFullYear()} {data.tenant.name}
          </p>
          <p className="mt-2">
            Loja criada com{" "}
            <Link to="/" className="underline">
              Lojora
            </Link>
          </p>
        </footer>
      </CartProvider>
    </TenantTheme>
  );
}

function Header({ name, slug, logo }: { name: string; slug: string; logo: string | null }) {
  const cart = useCart();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/loja/$slug" params={{ slug }} className="flex items-center gap-2">
          {logo ? (
            <img src={logo} alt={name} className="h-8 w-auto" loading="lazy" />
          ) : (
            <span
              aria-hidden
              className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground"
            >
              {name.trim().charAt(0).toUpperCase()}
            </span>
          )}
          <span className="text-lg font-semibold tracking-[0.2em] uppercase">{name}</span>
        </Link>
        <Link
          to="/loja/$slug/carrinho"
          params={{ slug }}
          className="relative inline-flex items-center gap-2 rounded-[var(--radius)] border border-border px-3 py-2 text-sm"
        >
          <span className="relative inline-flex items-center">
            <ShoppingBag className="h-4 w-4" />
            <span className="absolute inset-0 flex items-center justify-center pt-[3px] text-[7px] font-bold leading-none">
              {name.trim().charAt(0).toUpperCase()}
            </span>
          </span>
          <span>Carrinho</span>
          {cart.count > 0 ? (
            <span className="ml-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">
              {cart.count}
            </span>
          ) : null}
        </Link>
      </div>
    </header>
  );
}
