import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";

export type HeroSlide = {
  title: string;
  subtitle?: string;
  image?: string | null;
  imageAlt?: string;
  cta?: { label?: string; href?: string };
};

export function HeroCarousel({ tenantSlug, slides }: { tenantSlug: string; slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), 6500);
    return () => clearInterval(id);
  }, [count]);

  if (!count) return null;

  return (
    <section className="relative w-full overflow-hidden bg-muted">
      <div className="relative aspect-[4/5] w-full sm:aspect-[21/9]">
        {slides.map((slide, i) => (
          <div
            key={slide.title + i}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
          >
            {slide.image ? (
              <img
                src={slide.image}
                alt={slide.imageAlt ?? slide.title}
                width={1920}
                height={1088}
                {...(i === 0 ? {} : { loading: "lazy" as const })}
                className="h-full w-full object-cover object-right"
              />
            ) : null}
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,0.92)_0%,rgba(255,255,255,0.7)_38%,rgba(255,255,255,0)_70%)]" />
            <div className="absolute inset-0 flex items-center">
              <div className="mx-auto w-full max-w-7xl px-6 sm:px-10">
                <div className="max-w-md">
                  <h1 className="font-heading text-3xl font-semibold uppercase leading-[1.1] tracking-[0.1em] text-foreground sm:text-5xl">
                    {slide.title}
                  </h1>
                  {slide.subtitle ? (
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-foreground/65 sm:text-base">
                      {slide.subtitle}
                    </p>
                  ) : null}
                  {slide.cta?.label ? (
                    <Link
                      to="/$slug"
                      params={{ slug: tenantSlug }}
                      className="mt-8 inline-block bg-foreground px-8 py-3.5 text-[11px] font-semibold uppercase tracking-[0.25em] text-background transition-opacity hover:opacity-85"
                    >
                      {slide.cta.label}
                    </Link>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {count > 1 ? (
        <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Ir para o banner ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-[3px] w-8 transition-colors ${i === index ? "bg-foreground" : "bg-foreground/25"}`}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
