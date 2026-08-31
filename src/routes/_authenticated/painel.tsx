import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import {
  apagarBanner,
  apagarProduto,
  minhaLoja,
  salvarBanner,
  salvarLoja,
  salvarProduto,
} from "@/lib/loja.functions";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel da loja — Lojora" },
      { name: "description", content: "Edite a identidade, os produtos e os banners da sua loja." },
      { property: "og:title", content: "Painel da loja — Lojora" },
      { property: "og:description", content: "Edite a identidade e o catálogo da sua loja." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Painel,
});

type Form = {
  slug: string;
  nome: string;
  logo_url: string | null;
  cor_principal: string;
  whatsapp: string | null;
  instagram: string | null;
  facebook: string | null;
  anuncio_topo: string | null;
  hero_titulo: string | null;
  hero_subtitulo: string | null;
  rodape_texto: string | null;
  publicada: boolean;
};

const vazio: Form = {
  slug: "",
  nome: "",
  logo_url: null,
  cor_principal: "#111111",
  whatsapp: null,
  instagram: null,
  facebook: null,
  anuncio_topo: null,
  hero_titulo: null,
  hero_subtitulo: null,
  rodape_texto: null,
  publicada: true,
};

function preview(url: string | null) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  return `/api/public/img/${url.split("/").map(encodeURIComponent).join("/")}`;
}

function Painel() {
  const qc = useQueryClient();
  const fetchLoja = useServerFn(minhaLoja);
  const saveLoja = useServerFn(salvarLoja);
  const saveProduto = useServerFn(salvarProduto);
  const delProduto = useServerFn(apagarProduto);
  const saveBanner = useServerFn(salvarBanner);
  const delBanner = useServerFn(apagarBanner);

  const { data } = useQuery({ queryKey: ["minha-loja"], queryFn: () => fetchLoja() });
  const [form, setForm] = useState<Form>(vazio);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (data?.loja) setForm({ ...vazio, ...(data.loja as unknown as Form) });
  }, [data]);

  function set<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function upload(file: File) {
    const { data: userData } = await supabase.auth.getUser();
    const uid = userData.user?.id;
    if (!uid) throw new Error("Sessão expirada");
    const path = `${uid}/${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "")}`;
    const { error } = await supabase.storage.from("loja-assets").upload(path, file);
    if (error) throw new Error(error.message);
    return path;
  }

  async function submitLoja(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    try {
      await saveLoja({ data: form });
      toast.success("Loja salva!");
      qc.invalidateQueries({ queryKey: ["minha-loja"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erro ao salvar");
    } finally {
      setSalvando(false);
    }
  }

  const produtos = data?.produtos ?? [];
  const banners = data?.banners ?? [];

  return (
    <main className="mx-auto max-w-4xl space-y-8 px-6 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Painel da loja</h1>
          <p className="text-sm text-muted-foreground">
            {data?.loja ? (
              <a className="underline" href={`/loja/${data.loja.slug}`} target="_blank" rel="noreferrer">
                Ver minha loja: /loja/{data.loja.slug}
              </a>
            ) : (
              "Preencha os dados abaixo para publicar sua loja."
            )}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/">
            <Button variant="ghost" size="sm">
              Início
            </Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = "/";
            }}
          >
            Sair
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Identidade da loja</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitLoja} className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Nome da loja</Label>
              <Input value={form.nome} onChange={(e) => set("nome", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Endereço (/loja/...)</Label>
              <Input
                value={form.slug}
                onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>WhatsApp (com DDI, ex: 5511999999999)</Label>
              <Input value={form.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Cor principal</Label>
              <Input
                type="color"
                value={form.cor_principal}
                onChange={(e) => set("cor_principal", e.target.value)}
              />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Logo</Label>
              <div className="flex items-center gap-3">
                {preview(form.logo_url) && (
                  <img src={preview(form.logo_url)!} alt="Logo" className="h-10 w-auto" />
                )}
                <Input
                  type="file"
                  accept="image/*"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      set("logo_url", await upload(f));
                      toast.success("Logo enviada — salve para aplicar.");
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Falha no envio");
                    }
                  }}
                />
              </div>
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Aviso no topo</Label>
              <Input
                value={form.anuncio_topo ?? ""}
                onChange={(e) => set("anuncio_topo", e.target.value)}
                placeholder="FRETE GRÁTIS ACIMA DE R$ 199"
              />
            </div>
            <div className="space-y-2">
              <Label>Título do destaque</Label>
              <Input value={form.hero_titulo ?? ""} onChange={(e) => set("hero_titulo", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Subtítulo do destaque</Label>
              <Input
                value={form.hero_subtitulo ?? ""}
                onChange={(e) => set("hero_subtitulo", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Instagram (link)</Label>
              <Input value={form.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Facebook (link)</Label>
              <Input value={form.facebook ?? ""} onChange={(e) => set("facebook", e.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label>Texto do rodapé</Label>
              <Textarea
                value={form.rodape_texto ?? ""}
                onChange={(e) => set("rodape_texto", e.target.value)}
              />
            </div>
            <div className="flex items-center gap-3 sm:col-span-2">
              <Switch checked={form.publicada} onCheckedChange={(v) => set("publicada", v)} />
              <span className="text-sm">Loja publicada</span>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar loja"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Produtos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!data?.loja && <p className="text-sm text-muted-foreground">Salve sua loja primeiro.</p>}
          {produtos.map((p) => (
            <div key={p.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              {preview(p.imagem_url) && (
                <img src={preview(p.imagem_url)!} alt={p.titulo} className="h-14 w-14 rounded object-cover" />
              )}
              <div className="flex-1">
                <p className="font-medium">{p.titulo}</p>
                <p className="text-sm text-muted-foreground">
                  R$ {(p.preco_centavos / 100).toFixed(2).replace(".", ",")}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await delProduto({ data: { id: p.id } });
                  qc.invalidateQueries({ queryKey: ["minha-loja"] });
                }}
              >
                Remover
              </Button>
            </div>
          ))}

          {data?.loja && (
            <form
              className="grid gap-3 rounded-lg border border-dashed border-border p-4 sm:grid-cols-2"
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget as HTMLFormElement);
                const file = fd.get("imagem") as File | null;
                try {
                  const imagem_url = file && file.size > 0 ? await upload(file) : null;
                  await saveProduto({
                    data: {
                      titulo: String(fd.get("titulo") ?? ""),
                      descricao: String(fd.get("descricao") ?? "") || null,
                      preco_centavos: Math.round(Number(fd.get("preco") ?? 0) * 100),
                      preco_antigo_centavos: fd.get("preco_antigo")
                        ? Math.round(Number(fd.get("preco_antigo")) * 100)
                        : null,
                      imagem_url,
                      posicao: produtos.length,
                      ativo: true,
                    },
                  });
                  (e.target as HTMLFormElement).reset();
                  toast.success("Produto adicionado!");
                  qc.invalidateQueries({ queryKey: ["minha-loja"] });
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Erro ao salvar produto");
                }
              }}
            >
              <div className="space-y-2">
                <Label>Título</Label>
                <Input name="titulo" required />
              </div>
              <div className="space-y-2">
                <Label>Preço (R$)</Label>
                <Input name="preco" type="number" step="0.01" min="0" required />
              </div>
              <div className="space-y-2">
                <Label>Preço antigo (opcional)</Label>
                <Input name="preco_antigo" type="number" step="0.01" min="0" />
              </div>
              <div className="space-y-2">
                <Label>Foto</Label>
                <Input name="imagem" type="file" accept="image/*" />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Descrição</Label>
                <Textarea name="descricao" />
              </div>
              <div className="sm:col-span-2">
                <Button type="submit">Adicionar produto</Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Banners</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {banners.map((b) => (
            <div key={b.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <img src={preview(b.imagem_url)!} alt="Banner" className="h-14 w-24 rounded object-cover" />
              <span className="flex-1 truncate text-sm text-muted-foreground">{b.link ?? "sem link"}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={async () => {
                  await delBanner({ data: { id: b.id } });
                  qc.invalidateQueries({ queryKey: ["minha-loja"] });
                }}
              >
                Remover
              </Button>
            </div>
          ))}
          {data?.loja && (
            <form
              className="flex flex-wrap items-end gap-3 rounded-lg border border-dashed border-border p-4"
              onSubmit={async (e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget as HTMLFormElement);
                const file = fd.get("imagem") as File | null;
                if (!file || file.size === 0) {
                  toast.error("Escolha uma imagem");
                  return;
                }
                try {
                  await saveBanner({
                    data: {
                      imagem_url: await upload(file),
                      link: String(fd.get("link") ?? "") || null,
                      posicao: banners.length,
                    },
                  });
                  (e.target as HTMLFormElement).reset();
                  qc.invalidateQueries({ queryKey: ["minha-loja"] });
                } catch (err) {
                  toast.error(err instanceof Error ? err.message : "Erro ao salvar banner");
                }
              }}
            >
              <div className="space-y-2">
                <Label>Imagem</Label>
                <Input name="imagem" type="file" accept="image/*" />
              </div>
              <div className="space-y-2">
                <Label>Link (opcional)</Label>
                <Input name="link" />
              </div>
              <Button type="submit">Adicionar banner</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
