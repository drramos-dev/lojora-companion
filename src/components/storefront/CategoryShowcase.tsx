import { Link } from "@tanstack/react-router";
import type { StoreCategory } from "./types";

export function CategoryShowcase({
  tenantSlug,
  title,
  subtitle,
  categories,
}: {
  tenantSlug: string;
  title: string;
  subtitle?: string;
  categories: StoreCategory[];
}) {
  if (!categories.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
      <header className="mb-8 text-center">
        <h2 className="font-heading text-xl font-semibold uppercase tracking-[0.22em] sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-2 text-sm text-foreground/55">{subtitle}</p> : null}
      </header>

      <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {categories.map((c) => (
          <Link
            key={c.id}
            to="/$slug/categoria/$category"
            params={{ slug: tenantSlug, category: c.slug }}
            className="group w-[132px] shrink-0 snap-start sm:w-auto"
          >
            <div className="aspect-square overflow-hidden rounded-full bg-muted sm:rounded-none">
              {c.image_url ? (
                <img
                  src={c.image_url}
                  alt={c.name}
                  loading="lazy"
                  width={512}
                  height={512}
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="font-heading text-2xl text-foreground/20">{c.name.charAt(0)}</span>
                </div>
              )}
            </div>
            <p className="mt-3 text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/80">
              {c.name}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
