import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";
import type { StoreProduct } from "./types";

export function ProductCarousel({
  tenantSlug,
  brand,
  title,
  subtitle,
  products,
}: {
  tenantSlug: string;
  brand: string;
  title: string;
  subtitle?: string;
  products: StoreProduct[];
}) {
  const ref = useRef<HTMLDivElement>(null);
  if (!products.length) return null;

  const scrollBy = (dir: number) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(280, el.clientWidth * 0.8), behavior: "smooth" });
  };

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
      <header className="mb-8 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-semibold uppercase tracking-[0.22em] sm:text-2xl">{title}</h2>
          {subtitle ? <p className="mt-2 text-sm text-foreground/55">{subtitle}</p> : null}
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            aria-label="Anterior"
            onClick={() => scrollBy(-1)}
            className="flex h-10 w-10 items-center justify-center border border-foreground/15 transition-colors hover:bg-foreground hover:text-background"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Próximo"
            onClick={() => scrollBy(1)}
            className="flex h-10 w-10 items-center justify-center border border-foreground/15 transition-colors hover:bg-foreground hover:text-background"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div
        ref={ref}
        className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0"
      >
        {products.map((p) => (
          <div key={p.id} className="w-[62%] shrink-0 snap-start sm:w-[38%] lg:w-[23%]">
            <ProductCard tenantSlug={tenantSlug} brand={brand} product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
