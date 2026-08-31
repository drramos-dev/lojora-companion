import { createFileRoute, Outlet, notFound } from "@tanstack/react-router";
import { getStorefront } from "@/lib/storefront.functions";
import { TenantStorefront } from "@/components/storefront";
import type { StorefrontData } from "@/components/storefront";

export const Route = createFileRoute("/$slug")({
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
    const description = tenant.description ?? `Conheça as peças da loja ${tenant.name}.`;
    return {
      meta: [
        { title: tenant.name },
        { name: "description", content: description },
        { property: "og:title", content: tenant.name },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: tenant.favicon_url ? [{ rel: "icon", href: tenant.favicon_url }] : [],
    };
  },
  component: StoreLayout,
});

function StoreLayout() {
  const data = Route.useLoaderData() as unknown as StorefrontData;
  return (
    <TenantStorefront store={data}>
      <Outlet />
    </TenantStorefront>
  );
}
