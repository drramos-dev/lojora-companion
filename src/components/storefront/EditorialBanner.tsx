import { Link } from "@tanstack/react-router";
import type { CtaData } from "./types";

export function EditorialBanner({
  tenantSlug,
  title,
  subtitle,
  image,
  imageAlt,
  cta,
}: {
  tenantSlug: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  imageAlt?: string;
  cta?: CtaData;
}) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6">
      <div className="grid items-stretch gap-0 md:grid-cols-2">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted md:aspect-auto md:min-h-[420px]">
          {image ? (
            <img
              src={image}
              alt={imageAlt ?? title}
              loading="lazy"
              width={1600}
              height={912}
              className="h-full w-full object-cover"
            />
          ) : null}
        </div>
        <div className="flex flex-col justify-center gap-5 bg-muted/40 px-8 py-12 md:px-14">
          <h2 className="font-heading text-2xl font-semibold uppercase leading-tight tracking-[0.14em] sm:text-3xl">
            {title}
          </h2>
          {subtitle ? <p className="max-w-sm text-sm leading-relaxed text-foreground/60">{subtitle}</p> : null}
          {cta?.label ? (
            <Link
              to="/$slug"
              params={{ slug: tenantSlug }}
              className="w-fit border-b border-foreground pb-1 text-[11px] font-semibold uppercase tracking-[0.25em] transition-opacity hover:opacity-60"
            >
              {cta.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
