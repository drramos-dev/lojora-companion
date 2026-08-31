import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import {
  BenefitsSection,
  CategoryShowcase,
  EditorialBanner,
  HeroCarousel,
  InspirationSection,
  NewsletterSection,
  ProductCarousel,
  type StorefrontData,
} from "@/components/storefront";

const storeApi = getRouteApi("/$slug");

export const Route = createFileRoute("/$slug/")({
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StoreHome,
});

type Dict = Record<string, unknown>;
const str = (d: Dict | undefined, k: string) => (typeof d?.[k] === "string" ? (d[k] as string) : undefined);

function StoreHome() {
  const data = storeApi.useLoaderData() as unknown as StorefrontData;
  const { tenant, sections, categories, products } = data;
  const brand = tenant.name;

  const featured = products.filter((p) => p.is_featured);
  const newest = [...products]
    .sort((a, b) => (b.created_at ?? "").localeCompare(a.created_at ?? ""))
    .slice(0, 8);
  const bestsellers = [...products].slice(0, 8);

  const visible = sections.filter((s) => s.kind !== "announcement");

  return (
    <div>
      {visible.map((section) => {
        const d = (section.data ?? {}) as Dict;
        const title = str(d, "title") ?? "";
        const subtitle = str(d, "subtitle");
        const cta = d["cta"] as { label?: string; href?: string } | undefined;

        switch (section.kind) {
          case "hero":
            return (
              <HeroCarousel
                key={section.id}
                tenantSlug={tenant.slug}
                slides={[
                  {
                    title: title || brand,
                    ...(subtitle ? { subtitle } : {}),
                    image: str(d, "image") ?? null,
                    ...(str(d, "imageAlt") ? { imageAlt: str(d, "imageAlt")! } : {}),
                    ...(cta ? { cta } : {}),
                  },
                ]}
              />
            );
          case "categories":
            return (
              <div key={section.id} id="categorias">
                <CategoryShowcase
                  tenantSlug={tenant.slug}
                  title={title || "Categorias"}
                  {...(subtitle ? { subtitle } : {})}
                  categories={categories}
                />
              </div>
            );
          case "new":
            return (
              <ProductCarousel
                key={section.id}
                tenantSlug={tenant.slug}
                brand={brand}
                title={title || "Lançamentos"}
                {...(subtitle ? { subtitle } : {})}
                products={newest}
              />
            );
          case "featured":
            return (
              <ProductCarousel
                key={section.id}
                tenantSlug={tenant.slug}
                brand={brand}
                title={title || "Destaques"}
                {...(subtitle ? { subtitle } : {})}
                products={featured.length ? featured : products.slice(0, 8)}
              />
            );
          case "bestsellers":
            return (
              <ProductCarousel
                key={section.id}
                tenantSlug={tenant.slug}
                brand={brand}
                title={title || "Mais vendidos"}
                {...(subtitle ? { subtitle } : {})}
                products={bestsellers}
              />
            );
          case "editorial":
            return (
              <EditorialBanner
                key={section.id}
                tenantSlug={tenant.slug}
                title={title}
                {...(subtitle ? { subtitle } : {})}
                image={str(d, "image") ?? null}
                {...(str(d, "imageAlt") ? { imageAlt: str(d, "imageAlt")! } : {})}
                {...(cta ? { cta } : {})}
              />
            );
          case "inspiration":
            return (
              <InspirationSection
                key={section.id}
                title={title || "Inspire-se"}
                {...(subtitle ? { subtitle } : {})}
                images={(d["images"] as { url: string; alt?: string }[] | undefined) ?? []}
              />
            );
          case "benefits":
            return (
              <BenefitsSection
                key={section.id}
                items={(d["items"] as { title: string; text?: string }[] | undefined) ?? []}
              />
            );
          case "newsletter":
            return (
              <NewsletterSection
                key={section.id}
                title={title || "Receba novidades"}
                {...(subtitle ? { subtitle } : {})}
              />
            );
          default:
            return null;
        }
      })}

      {products.length === 0 ? (
        <p className="py-24 text-center text-sm text-foreground/55">Esta loja ainda não publicou produtos.</p>
      ) : null}
    </div>
  );
}
