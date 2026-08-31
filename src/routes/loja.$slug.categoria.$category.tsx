import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ProductCard } from "@/components/storefront/parts";

const storeApi = getRouteApi("/loja/$slug");

export const Route = createFileRoute("/loja/$slug/categoria/$category")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.category} — ${params.slug}` },
      { name: "description", content: `Produtos da categoria ${params.category} na loja ${params.slug}.` },
      { property: "og:title", content: `${params.category} — ${params.slug}` },
      { property: "og:description", content: `Produtos da categoria ${params.category}.` },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CategoryPage,
});

function CategoryPage() {
  const data = storeApi.useLoaderData();
  const { category } = Route.useParams();
  const cat = data.categories.find((c) => c.slug === category);
  const products = cat ? data.products.filter((p) => p.category_id === cat.id) : [];

  return (
    <div className="space-y-8 py-8">
      <nav className="text-xs text-muted-foreground">
        <Link to="/loja/$slug" params={{ slug: data.tenant.slug }} className="hover:underline">
          {data.tenant.name}
        </Link>
        <span className="px-2">/</span>
        <span>{cat?.name ?? category}</span>
      </nav>
      <h1 className="text-2xl font-semibold">{cat?.name ?? category}</h1>
      {products.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">Nenhum produto nesta categoria ainda.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} tenantSlug={data.tenant.slug} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
