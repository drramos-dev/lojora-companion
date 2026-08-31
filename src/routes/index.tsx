import { createFileRoute, Link } from "@tanstack/react-router";
import { getPublicStores } from "@/lib/platform.functions";

export const Route = createFileRoute("/")({
  loader: () => getPublicStores(),
  errorComponent: () => <p className="p-24 text-center text-sm text-muted-foreground">Não foi possível carregar a plataforma.</p>,
  notFoundComponent: () => <p className="p-24 text-center text-sm text-muted-foreground">Página não encontrada.</p>,
  head: () => ({
    meta: [
      { title: "Lojora — crie sua loja online multi-loja" },
      {
        name: "description",
        content: "Lojora é a plataforma SaaS para criar e gerenciar várias lojas online, cada uma com produtos, pedidos e identidade visual próprios.",
      },
      { property: "og:title", content: "Lojora — crie sua loja online" },
      { property: "og:description", content: "Plataforma SaaS multi-loja: catálogo, pedidos e identidade visual próprios para cada marca." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

function Landing() {
  const stores = Route.useLoaderData();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-4 py-6">
        <span className="text-sm font-semibold uppercase tracking-[0.35em]">Lojora</span>
        <div className="flex gap-2">
          <Link to="/auth" className="rounded-md border border-border px-3 py-2 text-sm">
            Entrar
          </Link>
          <Link to="/painel" className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">
            Criar loja
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4">
        <section className="py-20 text-center">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-6xl">Uma plataforma, infinitas lojas.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm text-muted-foreground sm:text-base">
            Crie lojas independentes com catálogo, pedidos, equipe e identidade visual próprios. Dados totalmente isolados entre
            marcas.
          </p>
          <Link
            to="/painel"
            className="mt-8 inline-block rounded-md bg-primary px-6 py-3 text-sm font-semibold uppercase tracking-wide text-primary-foreground"
          >
            Começar agora
          </Link>
        </section>

        <section className="grid gap-4 pb-20 md:grid-cols-3">
          {[
            ["Isolamento real", "Cada loja tem seus próprios produtos, pedidos e clientes, protegidos no banco de dados."],
            ["Identidade própria", "Cores, tipografia e seções da home configuráveis por loja."],
            ["Painel duplo", "Administração da plataforma e painel individual para cada lojista."],
          ].map(([title, text]) => (
            <div key={title} className="rounded-lg border border-border p-6">
              <h2 className="text-sm font-semibold uppercase tracking-wide">{title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>

        {stores.length > 0 ? (
          <section className="pb-24">
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.25em] text-muted-foreground">Lojas na plataforma</h2>
            <div className="grid gap-3 md:grid-cols-3">
              {stores.map((s) => (
                <Link key={s.slug} to="/loja/$slug" params={{ slug: s.slug }} className="rounded-lg border border-border p-5 hover:bg-muted/40">
                  <p className="font-medium">{s.name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.description ?? `/${s.slug}`}</p>
                </Link>
              ))}
            </div>
          </section>
        ) : null}
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Lojora
      </footer>
    </div>
  );
}
