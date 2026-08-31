export function InspirationSection({
  title,
  subtitle,
  images,
}: {
  title: string;
  subtitle?: string;
  images: { url: string; alt?: string }[];
}) {
  if (!images.length) return null;
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6">
      <header className="mb-8 text-center">
        <h2 className="font-heading text-xl font-semibold uppercase tracking-[0.22em] sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-2 text-sm text-foreground/55">{subtitle}</p> : null}
      </header>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {images.map((img, i) => (
          <figure key={img.url} className={`overflow-hidden bg-muted ${i === 0 ? "sm:col-span-1" : ""}`}>
            <img
              src={img.url}
              alt={img.alt ?? title}
              loading="lazy"
              width={900}
              height={1200}
              className="h-full w-full object-cover transition-transform duration-700 ease-out hover:scale-[1.03]"
            />
          </figure>
        ))}
      </div>
    </section>
  );
}
