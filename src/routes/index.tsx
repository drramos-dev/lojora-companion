import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, Check, Images, Package, Palette, Smartphone, Store } from "lucide-react";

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
    <main className="min-h-screen bg-brand-surface font-body text-brand-ink">
      <header className="border-b border-brand-line bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-md bg-brand-ink text-primary-foreground"><Store className="size-4" /></span>
            <span className="font-display text-xl font-bold">Lojora</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm"><Link to="/auth">Entrar</Link></Button>
            <Button asChild size="sm"><Link to="/painel">Criar loja</Link></Button>
          </div>
        </div>
      </header>

      <section className="overflow-hidden border-b border-brand-line bg-background">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.05fr_.95fr] md:items-center md:py-20">
          <div>
            <p className="mb-5 text-xs font-bold uppercase text-muted-foreground">Plataforma para joalherias e semijoias</p>
            <h1 className="max-w-3xl font-display text-4xl font-bold leading-tight sm:text-6xl">
              Sua loja online pronta para vender.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
              Crie sua vitrine com o layout profissional da Lojora. Edite marca, banners, produtos, preços e estoque em um painel simples.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><Link to="/painel">Criar minha loja <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline"><a href="/loja/lumen-semi-joias">Ver loja de exemplo</a></Button>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
              {['Sem programação', 'Catálogo editável', 'Pedidos no WhatsApp'].map((item) => (
                <span key={item} className="flex items-center gap-2"><Check className="size-4 text-brand-mint" />{item}</span>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="aspect-[4/5] overflow-hidden rounded-md border border-brand-line bg-brand-mint-soft p-4 shadow-xl">
              <div className="h-full overflow-hidden rounded-sm bg-background shadow-md">
                <div className="flex h-10 items-center justify-center bg-brand-ink text-[10px] uppercase text-primary-foreground">Frete grátis acima de R$ 199</div>
                <div className="border-b border-brand-line py-5 text-center font-display text-lg font-bold">SUA MARCA</div>
                <img src="/cdn/shop/files/Design_sem_nome_73_330x27ce.png" alt="Exemplo de produto em uma loja Lojora" className="aspect-square w-full object-cover" />
                <div className="space-y-2 p-5 text-center"><p className="text-xs uppercase text-muted-foreground">Coleção destaque</p><p className="font-display text-lg font-bold">Sua joia aqui</p><p className="text-sm">R$ 149,90</p></div>
              </div>
            </div>
            <div className="absolute -bottom-4 -left-3 flex items-center gap-3 rounded-md border border-brand-line bg-background p-3 shadow-lg">
              <Smartphone className="size-5 text-brand-mint" /><div><p className="text-xs font-bold">Pronta para celular</p><p className="text-xs text-muted-foreground">Layout responsivo</p></div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="max-w-2xl"><p className="text-xs font-bold uppercase text-muted-foreground">Tudo no seu controle</p><h2 className="mt-3 font-display text-3xl font-bold">Você edita. A Lojora mantém o padrão.</h2></div>
        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-brand-line bg-brand-line md:grid-cols-3">
          {[
            [Palette, 'Identidade da loja', 'Troque logo, cores, avisos, textos e links sem alterar a estrutura do template.'],
            [Package, 'Produtos e estoque', 'Cadastre fotos, preços, promoções e acompanhe a disponibilidade de cada peça.'],
            [Images, 'Banners e vitrine', 'Atualize os destaques da sua loja e publique as novidades para seus clientes.'],
          ].map(([Icon, title, text]) => {
            const FeatureIcon = Icon as typeof Palette;
            return <article key={String(title)} className="bg-background p-7"><FeatureIcon className="size-6 text-brand-mint" /><h3 className="mt-5 font-display text-lg font-bold">{String(title)}</h3><p className="mt-2 leading-6 text-muted-foreground">{String(text)}</p></article>;
          })}
        </div>
      </section>

      {lojas && lojas.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
          <h2 className="mb-6 font-display text-2xl font-bold">Lojas publicadas</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {lojas.map((l) => (
              <a
                key={l.slug}
                href={`/loja/${l.slug}`}
                className="rounded-md border border-brand-line bg-background p-5 transition-colors hover:bg-brand-mint-soft"
              >
                <p className="font-medium">{l.nome}</p>
                <p className="mt-1 text-sm text-muted-foreground">/loja/{l.slug}</p>
              </a>
            ))}
          </div>
        </section>
      )}
      <section className="bg-brand-ink px-4 py-14 text-center text-primary-foreground sm:px-6">
        <h2 className="font-display text-3xl font-bold">Sua loja começa aqui.</h2>
        <p className="mx-auto mt-3 max-w-lg text-primary-foreground/70">Crie sua conta e personalize sua primeira vitrine agora.</p>
        <Button asChild size="lg" className="mt-7 bg-brand-mint text-brand-ink hover:bg-brand-mint/90"><Link to="/painel">Começar agora <ArrowRight /></Link></Button>
      </section>
      <footer className="border-t border-brand-line bg-background px-4 py-8"><div className="mx-auto flex max-w-7xl justify-between text-sm text-muted-foreground"><span className="font-display font-bold text-brand-ink">Lojora</span><span>Plataforma para lojas online</span></div></footer>
    </main>
  );
}
