import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ExternalLink, LayoutDashboard, LogOut, Package, ShoppingBag, Store } from "lucide-react";

import {
  apagarBanner,
  apagarProduto,
  atualizarStatusPedido,
  listarPedidos,
  minhaLoja,
  salvarBanner,
  salvarLoja,
  salvarProduto,
} from "@/lib/loja.functions";
import type { PedidoItem } from "@/lib/loja.functions";

import { supabase } from "@/integrations/supabase/client";
import { PlatformShell } from "@/components/platform-shell";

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
  const fetchPedidos = useServerFn(listarPedidos);
  const setStatusPedido = useServerFn(atualizarStatusPedido);
  const { data: pedidos } = useQuery({ queryKey: ["meus-pedidos"], queryFn: () => fetchPedidos() });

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
    <PlatformShell
      area="Dashboard"
      wide
      action={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={async () => {
            await supabase.auth.signOut();
            window.location.href = "/";
          }}
        >
          <LogOut /> <span className="hidden sm:inline">Sair</span>
        </Button>
      }
    >
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      <aside className="h-fit rounded-md border border-brand-line bg-background p-3">
        <p className="px-3 pb-3 pt-2 text-xs font-bold uppercase text-muted-foreground">Gerenciamento</p>
        <nav className="space-y-1">
          <a href="#visao-geral" className="flex items-center gap-3 rounded-md bg-brand-mint-soft px-3 py-2.5 text-sm font-medium"><LayoutDashboard className="size-4" />Visão geral</a>
          <a href="#identidade" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><Store className="size-4" />Minha loja</a>
          <a href="#produtos" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><Package className="size-4" />Produtos</a>
          <a href="#pedidos" className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted"><ShoppingBag className="size-4" />Pedidos</a>

        </nav>
      </aside>
      <div className="min-w-0 space-y-8">
      <header id="visao-geral" className="flex flex-wrap items-end justify-between gap-4 border-b border-brand-line pb-6">
        <div>
          <p className="text-xs font-bold uppercase text-muted-foreground">Área administrativa</p>
          <h1 className="mt-2 font-display text-3xl font-bold">Dashboard da loja</h1>
          <p className="mt-2 text-sm text-muted-foreground">{data?.loja ? `Gerencie a vitrine da ${data.loja.nome}.` : "Preencha os dados abaixo para publicar sua loja."}</p>
        </div>
        {data?.loja ? <Button asChild><a href={`/loja/${data.loja.slug}`} target="_blank" rel="noreferrer">Ver minha loja <ExternalLink /></a></Button> : <Button asChild variant="outline"><Link to="/">Ver site</Link></Button>}
      </header>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-md border border-brand-line bg-background p-5"><p className="text-xs uppercase text-muted-foreground">Status</p><p className="mt-2 font-display text-xl font-bold">{form.publicada ? "Publicada" : "Rascunho"}</p></div>
        <div className="rounded-md border border-brand-line bg-background p-5"><p className="text-xs uppercase text-muted-foreground">Produtos</p><p className="mt-2 font-display text-xl font-bold">{produtos.length}</p></div>
        <div className="rounded-md border border-brand-line bg-background p-5"><p className="text-xs uppercase text-muted-foreground">Banners</p><p className="mt-2 font-display text-xl font-bold">{banners.length}</p></div>
        <div className="rounded-md border border-brand-line bg-background p-5"><p className="text-xs uppercase text-muted-foreground">Pedidos</p><p className="mt-2 font-display text-xl font-bold">{pedidos?.length ?? 0}</p></div>
      </div>

      <Card id="pedidos">
        <CardHeader>
          <CardTitle>Pedidos recebidos</CardTitle>
        </CardHeader>
        <CardContent>
          {!pedidos?.length ? (
            <p className="text-sm text-muted-foreground">Nenhum pedido ainda. Assim que um cliente finalizar o carrinho, ele aparece aqui.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-sm">
                <thead>
                  <tr className="border-b border-brand-line text-left text-xs uppercase text-muted-foreground">
                    <th className="py-2 pr-3">Pedido</th>
                    <th className="py-2 pr-3">Cliente</th>
                    <th className="py-2 pr-3">Itens</th>
                    <th className="py-2 pr-3">Pagamento</th>
                    <th className="py-2 pr-3">Total</th>
                    <th className="py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {pedidos.map((p) => (
                    <tr key={p.id} className="border-b border-brand-line/60 align-top">
                      <td className="py-3 pr-3">
                        <span className="font-medium">{p.numero}</span>
                        <span className="block text-xs text-muted-foreground">
                          {new Date(p.created_at).toLocaleString("pt-BR")}
                        </span>
                      </td>
                      <td className="py-3 pr-3">
                        {p.cliente_nome || "—"}
                        <span className="block text-xs text-muted-foreground">{p.cliente_telefone || ""}</span>
                      </td>
                      <td className="py-3 pr-3 text-xs text-muted-foreground">
                        {((p.itens ?? []) as unknown as PedidoItem[]).map((i) => (
                          <span key={i.produto_id} className="block">
                            {i.quantidade}x {i.titulo}
                          </span>
                        ))}
                      </td>
                      <td className="py-3 pr-3 capitalize">{rotuloPagamento(p.forma_pagamento)}</td>
                      <td className="py-3 pr-3 font-medium">{brl(p.total_centavos)}</td>
                      <td className="py-3">
                        <select
                          value={p.status}
                          className="rounded-md border border-brand-line bg-background px-2 py-1 text-xs"
                          onChange={async (e) => {
                            try {
                              await setStatusPedido({ data: { id: p.id, status: e.target.value as never } });
                              qc.invalidateQueries({ queryKey: ["meus-pedidos"] });
                              toast.success("Status atualizado");
                            } catch {
                              toast.error("Não foi possível atualizar");
                            }
                          }}
                        >
                          <option value="pendente">Pendente</option>
                          <option value="pago">Pago</option>
                          <option value="enviado">Enviado</option>
                          <option value="concluido">Concluído</option>
                          <option value="cancelado">Cancelado</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>



      <Card id="identidade">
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

      <Card id="produtos">
        <CardHeader>
          <CardTitle>Produtos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {!data?.loja && <p className="text-sm text-muted-foreground">Salve sua loja primeiro.</p>}

          {produtos.map((p) => (
            <ProdutoLinha
              key={p.id}
              produto={p as unknown as Produto}
              upload={upload}
              onSalvar={async (valores) => {
                await saveProduto({ data: { ...valores, id: p.id } });
                toast.success("Produto atualizado!");
                qc.invalidateQueries({ queryKey: ["minha-loja"] });
              }}
              onRemover={async () => {
                await delProduto({ data: { id: p.id } });
                qc.invalidateQueries({ queryKey: ["minha-loja"] });
              }}
            />
          ))}

          {data?.loja && (
            <ProdutoForm
              key={`novo-${produtos.length}`}
              posicao={produtos.length}
              upload={upload}
              onSalvar={async (valores) => {
                await saveProduto({ data: valores });
                toast.success("Produto adicionado!");
                qc.invalidateQueries({ queryKey: ["minha-loja"] });
              }}
            />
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
      </div>
      </div>
    </PlatformShell>

  );
}

type Produto = {
  id: string;
  titulo: string;
  descricao: string | null;
  preco_centavos: number;
  preco_antigo_centavos: number | null;
  imagem_url: string | null;
  posicao: number;
  ativo: boolean;
  estoque: number;
  controlar_estoque: boolean;
};

type ProdutoValores = {
  titulo: string;
  descricao: string | null;
  preco_centavos: number;
  preco_antigo_centavos: number | null;
  imagem_url: string | null;
  posicao: number;
  ativo: boolean;
  estoque: number;
  controlar_estoque: boolean;
};

const PAGAMENTOS: Record<string, string> = {
  pix: "Pix",
  cartao: "Cartão de crédito",
  boleto: "Boleto",
  whatsapp: "Combinar no WhatsApp",
};

function rotuloPagamento(v: string) {
  return PAGAMENTOS[v] ?? v;
}

function brl(cents: number) {
  return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
}

function reais(cents: number | null | undefined) {
  return cents == null ? "" : (cents / 100).toFixed(2);
}

function ProdutoForm({
  produto,
  posicao,
  upload,
  onSalvar,
  onCancelar,
}: {
  produto?: Produto;
  posicao: number;
  upload: (file: File) => Promise<string>;
  onSalvar: (valores: ProdutoValores) => Promise<void>;
  onCancelar?: () => void;
}) {
  const [titulo, setTitulo] = useState(produto?.titulo ?? "");
  const [descricao, setDescricao] = useState(produto?.descricao ?? "");
  const [preco, setPreco] = useState(reais(produto?.preco_centavos));
  const [precoAntigo, setPrecoAntigo] = useState(reais(produto?.preco_antigo_centavos));
  const [imagem, setImagem] = useState<string | null>(produto?.imagem_url ?? null);
  const [estoque, setEstoque] = useState(String(produto?.estoque ?? 0));
  const [controlar, setControlar] = useState(produto?.controlar_estoque ?? false);
  const [ativo, setAtivo] = useState(produto?.ativo ?? true);
  const [salvando, setSalvando] = useState(false);

  return (
    <form
      className="grid gap-3 rounded-lg border border-dashed border-border p-4 sm:grid-cols-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setSalvando(true);
        try {
          await onSalvar({
            titulo,
            descricao: descricao || null,
            preco_centavos: Math.round(Number(preco || 0) * 100),
            preco_antigo_centavos: precoAntigo ? Math.round(Number(precoAntigo) * 100) : null,
            imagem_url: imagem,
            posicao: produto?.posicao ?? posicao,
            ativo,
            estoque: Math.max(0, Math.round(Number(estoque || 0))),
            controlar_estoque: controlar,
          });
          if (!produto) {
            setTitulo("");
            setDescricao("");
            setPreco("");
            setPrecoAntigo("");
            setImagem(null);
            setEstoque("0");
          }
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Erro ao salvar produto");
        } finally {
          setSalvando(false);
        }
      }}
    >
      <div className="space-y-2">
        <Label>Título</Label>
        <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <Label>Preço (R$)</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Preço antigo (opcional)</Label>
        <Input
          type="number"
          step="0.01"
          min="0"
          value={precoAntigo}
          onChange={(e) => setPrecoAntigo(e.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label>Estoque</Label>
        <Input
          type="number"
          min="0"
          step="1"
          value={estoque}
          onChange={(e) => setEstoque(e.target.value)}
          disabled={!controlar}
        />
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label>Foto</Label>
        <div className="flex items-center gap-3">
          {preview(imagem) && (
            <img src={preview(imagem)!} alt={titulo || "Produto"} className="h-14 w-14 rounded object-cover" />
          )}
          <Input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                setImagem(await upload(f));
                toast.success("Foto enviada — salve o produto.");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Falha no envio");
              }
            }}
          />
        </div>
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label>Descrição</Label>
        <Textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={controlar} onCheckedChange={setControlar} />
        <span className="text-sm">Controlar estoque</span>
      </div>
      <div className="flex items-center gap-3">
        <Switch checked={ativo} onCheckedChange={setAtivo} />
        <span className="text-sm">Visível na loja</span>
      </div>
      <div className="flex gap-2 sm:col-span-2">
        <Button type="submit" disabled={salvando}>
          {salvando ? "Salvando..." : produto ? "Salvar alterações" : "Adicionar produto"}
        </Button>
        {onCancelar && (
          <Button type="button" variant="ghost" onClick={onCancelar}>
            Cancelar
          </Button>
        )}
      </div>
    </form>
  );
}

function ProdutoLinha({
  produto,
  upload,
  onSalvar,
  onRemover,
}: {
  produto: Produto;
  upload: (file: File) => Promise<string>;
  onSalvar: (valores: ProdutoValores) => Promise<void>;
  onRemover: () => Promise<void>;
}) {
  const [editando, setEditando] = useState(false);

  if (editando) {
    return (
      <ProdutoForm
        produto={produto}
        posicao={produto.posicao}
        upload={upload}
        onSalvar={async (v) => {
          await onSalvar(v);
          setEditando(false);
        }}
        onCancelar={() => setEditando(false)}
      />
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-lg border border-border p-3">
      {preview(produto.imagem_url) && (
        <img src={preview(produto.imagem_url)!} alt={produto.titulo} className="h-14 w-14 rounded object-cover" />
      )}
      <div className="flex-1">
        <p className="font-medium">
          {produto.titulo} {!produto.ativo && <span className="text-xs text-muted-foreground">(oculto)</span>}
        </p>
        <p className="text-sm text-muted-foreground">
          R$ {(produto.preco_centavos / 100).toFixed(2).replace(".", ",")}
          {produto.controlar_estoque
            ? produto.estoque > 0
              ? ` · ${produto.estoque} em estoque`
              : " · esgotado"
            : " · estoque livre"}
        </p>
      </div>
      <Button variant="outline" size="sm" onClick={() => setEditando(true)}>
        Editar
      </Button>
      <Button variant="ghost" size="sm" onClick={onRemover}>
        Remover
      </Button>
    </div>
  );
}
