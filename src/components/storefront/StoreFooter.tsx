import { Link } from "@tanstack/react-router";
import type { StoreCategory, StoreTenant } from "./types";

type FooterColumn = { title: string; links: { label: string; href?: string }[] };

export function StoreFooter({
  tenant,
  categories,
  footer,
  social,
}: {
  tenant: StoreTenant;
  categories: StoreCategory[];
  footer?: Record<string, unknown> | null;
  social?: Record<string, unknown> | null;
}) {
  const about = (footer?.["about"] as string | undefined) ?? tenant.description ?? "";
  const columns = (footer?.["columns"] as FooterColumn[] | undefined) ?? [];
  const note = footer?.["note"] as string | undefined;
  const socialEntries = Object.entries((social ?? {}) as Record<string, string>).filter(([, v]) => Boolean(v));

  return (
    <footer className="border-t border-foreground/10 bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <Link to="/$slug" params={{ slug: tenant.slug }} className="inline-flex items-center gap-2">
            {tenant.logo_url ? (
              <img src={tenant.logo_url} alt={tenant.name} className="h-7 w-auto" loading="lazy" />
            ) : null}
            <span className="font-heading text-base font-semibold uppercase tracking-[0.3em]">{tenant.name}</span>
          </Link>
          {about ? <p className="mt-4 max-w-xs text-xs leading-relaxed text-foreground/55">{about}</p> : null}
          {socialEntries.length ? (
            <ul className="mt-5 flex gap-4 text-[11px] uppercase tracking-[0.18em] text-foreground/60">
              {socialEntries.map(([k, v]) => (
                <li key={k}>
                  <a href={v} target="_blank" rel="noreferrer noopener" className="hover:text-foreground">
                    {k}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em]">Categorias</h3>
          <ul className="mt-4 space-y-2.5 text-xs text-foreground/60">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link
                  to="/$slug/categoria/$category"
                  params={{ slug: tenant.slug, category: c.slug }}
                  className="hover:text-foreground"
                >
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {columns.slice(0, 2).map((col) => (
          <div key={col.title}>
            <h3 className="font-heading text-[11px] font-semibold uppercase tracking-[0.2em]">{col.title}</h3>
            <ul className="mt-4 space-y-2.5 text-xs text-foreground/60">
              {(col.links ?? []).map((l) => (
                <li key={l.label}>
                  {l.href ? (
                    <a href={l.href} className="hover:text-foreground">
                      {l.label}
                    </a>
                  ) : (
                    <span>{l.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-foreground/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-[10px] uppercase tracking-[0.18em] text-foreground/45 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {tenant.name}
            {note ? ` · ${note}` : ""}
          </p>
          <p>
            Loja criada com{" "}
            <Link to="/" className="underline underline-offset-4 hover:text-foreground">
              Lojora
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
