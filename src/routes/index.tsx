import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";

import { listarLojas } from "@/lib/loja.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lojora — Crie sua loja de joias em minutos" },
      {
        name: "description",
        content:
          "Plataforma para criar sua loja online com layout pronto, catálogo de produtos e pedidos pelo WhatsApp.",
      },
      { property: "og:title", content: "Lojora — Crie sua loja de joias em minutos" },
      {
        property: "og:description",
        content: "Layout pronto, catálogo editável e pedidos direto no WhatsApp.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

function Home() {
  const fetchLojas = useServerFn(listarLojas);
  const { data: lojas } = useQuery({ queryKey: ["lojas"], queryFn: () => fetchLojas() });

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
        <span className="text-lg font-semibold tracking-tight">Lojora</span>
        <Link to="/painel">
          <Button size="sm">Área do lojista</Button>
        </Link>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-20 text-center">
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Sua loja de joias online, pronta hoje
        </h1>
        <p className="mt-5 text-muted-foreground">
          Use o mesmo layout profissional em todas as lojas: você só troca logo, cores, textos, fotos e
          produtos. Os pedidos chegam direto no seu WhatsApp.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/painel">
            <Button size="lg">Criar minha loja</Button>
          </Link>
          <Link to="/auth">
            <Button size="lg" variant="outline">
              Entrar
            </Button>
          </Link>
        </div>
      </section>

      {lojas && lojas.length > 0 && (
        <section className="mx-auto max-w-5xl px-6 pb-24">
          <h2 className="mb-6 text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Lojas publicadas
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lojas.map((l) => (
              <a
                key={l.slug}
                href={`/loja/${l.slug}`}
                className="rounded-xl border border-border p-5 transition-colors hover:bg-accent"
              >
                <p className="font-medium">{l.nome}</p>
                <p className="mt-1 text-sm text-muted-foreground">/loja/{l.slug}</p>
              </a>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
