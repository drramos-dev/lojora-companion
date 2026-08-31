import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Edit2, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";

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
import { AdminShell, TabButton, ui } from "@/components/admin-shell";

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
  aviso_carrinho: string | null;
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
  aviso_carrinho: null,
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

type Aba = "loja" | "produtos" | "pedidos" | "banners";

function Painel() {
  const qc = useQueryClient();
  const fetchLoja = useServerFn(minhaLoja);
  const saveLoja = useServerFn(salvarLoja);
  const saveProduto = useServerFn(salvarProduto);
  const delProduto = useServerFn(apagarProduto);
  const saveBanner = useServerFn(salvarBanner);
  const delBanner = useServerFn(apagarBanner);

  const { data, isLoading } = useQuery({ queryKey: ["minha-loja"], queryFn: () => fetchLoja() });
  const fetchPedidos = useServerFn(listarPedidos);
  const setStatusPedido = useServerFn(atualizarStatusPedido);
  const { data: pedidos } = useQuery({ queryKey: ["meus-pedidos"], queryFn: () => fetchPedidos() });

  const [aba, setAba] = useState<Aba>("produtos");
  const [form, setForm] = useState<Form>(vazio);
  const [salvando, setSalvando] = useState(false);
  const [novoProduto, setNovoProduto] = useState(false);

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

  const abas: { id: Aba; nome: string }[] = [
    { id: "produtos", nome: "Inventário" },
    { id: "pedidos", nome: "Pedidos" },
    { id: "loja", nome: "Identidade" },
    { id: "banners", nome: "Banners" },
  ];

  return (
    <AdminShell
      titulo={data?.loja ? `Painel ${data.loja.nome}` : "Painel"}
      onSair={async () => {
        await qc.cancelQueries();
        qc.clear();
        await supabase.auth.signOut();
        window.location.href = "/auth";
      }}
      tabs={abas.map((a) => (
        <TabButton key={a.id} ativo={aba === a.id} onClick={() => setAba(a.id)}>
          {a.nome}
        </TabButton>
      ))}
    >
      {isLoading ? (
        <div className="flex justify-center py-24">
          <Loader2 className="size-6 animate-spin text-white/20" />
        </div>
      ) : (
        <>
          {aba === "produtos" && (
            <section className="space-y-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h1 className={ui.title}>Inventário</h1>
                  <p className={`mt-3 ${ui.micro}`}>{produtos.length} itens cadastrados</p>
                </div>
                <div className="flex gap-3">
                  {data?.loja && (
                    <a className={ui.secondary} href={`/loja/${data.loja.slug}`} target="_blank" rel="noreferrer">
                      Ver loja <ExternalLink className="size-3.5" />
                    </a>
                  )}
                  <button type="button" className={ui.primary} onClick={() => setNovoProduto((v) => !v)} disabled={!data?.loja}>
                    <Plus className="size-3.5" /> Novo Produto
                  </button>
                </div>
              </div>

              {!data?.loja && <p className="text-sm text-white/40">Salve a identidade da sua loja primeiro.</p>}

              {novoProduto && data?.loja && (
                <ProdutoForm
                  key={`novo-${produtos.length}`}
                  posicao={produtos.length}
                  upload={upload}
                  onCancelar={() => setNovoProduto(false)}
                  onSalvar={async (valores) => {
                    await saveProduto({ data: valores });
                    toast.success("Produto adicionado!");
                    setNovoProduto(false);
                    qc.invalidateQueries({ queryKey: ["minha-loja"] });
                  }}
                />
              )}

              {!produtos.length && data?.loja && !novoProduto && (
                <p className="py-16 text-center text-sm text-white/40">Nenhum produto cadastrado.</p>
              )}

              <div className="space-y-3">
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
              </div>
            </section>
          )}

          {aba === "pedidos" && (
            <section className="space-y-8">
              <div>
                <h1 className={ui.title}>Pedidos</h1>
                <p className={`mt-3 ${ui.micro}`}>{pedidos?.length ?? 0} pedidos recebidos</p>
              </div>
              {!pedidos?.length ? (
                <p className="py-16 text-center text-sm text-white/40">Nenhum pedido ainda.</p>
              ) : (
                <div className="space-y-3">
                  {pedidos.map((p) => (
                    <details key={p.id} className="border border-white/10 bg-white/5">
                      <summary className="flex cursor-pointer flex-wrap items-center gap-4 px-6 py-5">
                        <span className="font-serif tracking-[0.15em]">{p.numero}</span>
                        <span className="text-sm font-light text-white/60">{p.cliente_nome || "—"}</span>
                        <span className="ml-auto text-sm font-light">{brl(p.total_centavos)}</span>
                        <span className={ui.micro}>{p.status}</span>
                      </summary>
                      <div className="space-y-4 border-t border-white/10 px-6 py-5">
                        <p className={ui.micro}>{new Date(p.created_at).toLocaleString("pt-BR")}</p>
                        <p className="text-sm font-light text-white/70">
                          {p.cliente_telefone || "sem telefone"} · {rotuloPagamento(p.forma_pagamento)}
                        </p>
                        <div className="space-y-1 text-sm font-light text-white/60">
                          {((p.itens ?? []) as unknown as PedidoItem[]).map((i) => (
                            <p key={i.produto_id}>
                              {i.quantidade}x {i.titulo}
                            </p>
                          ))}
                        </div>
                        <div className="space-y-2">
                          <span className={ui.label}>Status</span>
                          <select
                            value={p.status}
                            className={ui.input}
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
                        </div>
                      </div>
                    </details>
                  ))}
                </div>
              )}
            </section>
          )}

          {aba === "loja" && (
            <section className="space-y-8">
              <div>
                <h1 className={ui.title}>Identidade</h1>
                <p className={`mt-3 ${ui.micro}`}>Marca, contato e vitrine</p>
              </div>
              <form onSubmit={submitLoja} className={`${ui.panel} grid gap-6 md:grid-cols-2`}>
                <div className="space-y-2">
                  <label className={ui.label}>Nome da loja</label>
                  <input className={ui.input} value={form.nome} onChange={(e) => set("nome", e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Endereço (/loja/...)</label>
                  <input
                    className={ui.input}
                    value={form.slug}
                    onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>WhatsApp (ex: 5511999999999)</label>
                  <input className={ui.input} value={form.whatsapp ?? ""} onChange={(e) => set("whatsapp", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Cor principal</label>
                  <input
                    type="color"
                    className={`${ui.input} h-12 p-1`}
                    value={form.cor_principal}
                    onChange={(e) => set("cor_principal", e.target.value)}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className={ui.label}>Logo</label>
                  <div className="flex items-center gap-4">
                    {preview(form.logo_url) && <img src={preview(form.logo_url)!} alt="Logo" className="h-10 w-auto" />}
                    <label className={`${ui.secondary} cursor-pointer`}>
                      Enviar imagem
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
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
                    </label>
                  </div>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className={ui.label}>Aviso no topo</label>
                  <input
                    className={ui.input}
                    value={form.anuncio_topo ?? ""}
                    onChange={(e) => set("anuncio_topo", e.target.value)}
                    placeholder="FRETE GRÁTIS ACIMA DE R$ 199"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className={ui.label}>Aviso no carrinho (opcional)</label>
                  <input
                    className={ui.input}
                    value={form.aviso_carrinho ?? ""}
                    onChange={(e) => set("aviso_carrinho", e.target.value)}
                    placeholder="Deixe vazio para não exibir nenhuma faixa no carrinho"
                  />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Título do destaque</label>
                  <input className={ui.input} value={form.hero_titulo ?? ""} onChange={(e) => set("hero_titulo", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Subtítulo do destaque</label>
                  <input className={ui.input} value={form.hero_subtitulo ?? ""} onChange={(e) => set("hero_subtitulo", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Instagram (link)</label>
                  <input className={ui.input} value={form.instagram ?? ""} onChange={(e) => set("instagram", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className={ui.label}>Facebook (link)</label>
                  <input className={ui.input} value={form.facebook ?? ""} onChange={(e) => set("facebook", e.target.value)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className={ui.label}>Texto do rodapé</label>
                  <textarea
                    className={`${ui.input} min-h-24`}
                    value={form.rodape_texto ?? ""}
                    onChange={(e) => set("rodape_texto", e.target.value)}
                  />
                </div>
                <label className="flex items-center gap-3 md:col-span-2">
                  <input type="checkbox" checked={form.publicada} onChange={(e) => set("publicada", e.target.checked)} className="size-4 accent-white" />
                  <span className={ui.label}>Publicada</span>
                </label>
                <div className="md:col-span-2">
                  <button type="submit" className={ui.primary} disabled={salvando}>
                    {salvando ? "Salvando..." : "Salvar"}
                  </button>
                </div>
              </form>
            </section>
          )}

          {aba === "banners" && (
            <section className="space-y-8">
              <div>
                <h1 className={ui.title}>Banners</h1>
                <p className={`mt-3 ${ui.micro}`}>{banners.length} banners</p>
              </div>
              <div className="space-y-3">
                {banners.map((b) => (
                  <div key={b.id} className={ui.row}>
                    <img src={preview(b.imagem_url)!} alt="Banner" className="h-14 w-24 object-cover" />
                    <span className="flex-1 truncate text-sm font-light text-white/60">{b.link ?? "sem link"}</span>
                    <button
                      type="button"
                      aria-label="Excluir banner"
                      className="text-white/40 transition-colors hover:text-red-400"
                      onClick={async () => {
                        await delBanner({ data: { id: b.id } });
                        qc.invalidateQueries({ queryKey: ["minha-loja"] });
                      }}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
              </div>
              {data?.loja && (
                <form
                  className={`${ui.panel} grid gap-6 md:grid-cols-2`}
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const formEl = e.currentTarget as HTMLFormElement;
                    const fd = new FormData(formEl);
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
                      formEl.reset();
                      qc.invalidateQueries({ queryKey: ["minha-loja"] });
                    } catch (err) {
                      toast.error(err instanceof Error ? err.message : "Erro ao salvar banner");
                    }
                  }}
                >
                  <div className="space-y-2">
                    <label className={ui.label}>Imagem</label>
                    <input name="imagem" type="file" accept="image/*" className={`${ui.input} file:mr-4 file:border-0 file:bg-transparent file:text-[10px] file:uppercase file:tracking-[0.2em] file:text-white/70`} />
                  </div>
                  <div className="space-y-2">
                    <label className={ui.label}>Link (opcional)</label>
                    <input name="link" className={ui.input} />
                  </div>
                  <div className="md:col-span-2">
                    <button type="submit" className={ui.primary}>
                      Adicionar banner
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </>
      )}
    </AdminShell>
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
      className={`${ui.panel} grid gap-6 md:grid-cols-2`}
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
      <h2 className="font-serif text-sm uppercase tracking-[0.3em] text-white md:col-span-2">
        {produto ? "Editar produto" : "Novo produto"}
      </h2>
      <div className="space-y-2">
        <label className={ui.label}>Título</label>
        <input className={ui.input} value={titulo} onChange={(e) => setTitulo(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Preço (R$)</label>
        <input className={ui.input} type="number" step="0.01" min="0" value={preco} onChange={(e) => setPreco(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Preço antigo (opcional)</label>
        <input className={ui.input} type="number" step="0.01" min="0" value={precoAntigo} onChange={(e) => setPrecoAntigo(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Estoque</label>
        <input className={ui.input} type="number" min="0" step="1" value={estoque} onChange={(e) => setEstoque(e.target.value)} disabled={!controlar} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={ui.label}>Foto</label>
        <div className="flex items-center gap-4">
          {preview(imagem) && <img src={preview(imagem)!} alt={titulo || "Produto"} className="h-14 w-14 object-cover" />}
          <label className={`${ui.secondary} cursor-pointer`}>
            Enviar imagem
            <input
              type="file"
              accept="image/*"
              className="hidden"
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
          </label>
        </div>
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={ui.label}>Descrição</label>
        <textarea className={`${ui.input} min-h-24`} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={controlar} onChange={(e) => setControlar(e.target.checked)} className="size-4 accent-white" />
        <span className={ui.label}>Controlar estoque</span>
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} className="size-4 accent-white" />
        <span className={ui.label}>Publicado</span>
      </label>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className={ui.primary} disabled={salvando}>
          {salvando ? "Salvando..." : produto ? "Salvar alterações" : "Adicionar produto"}
        </button>
        {onCancelar && (
          <button type="button" className={ui.secondary} onClick={onCancelar}>
            Cancelar
          </button>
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
    <div className={ui.row}>
      {preview(produto.imagem_url) && (
        <img src={preview(produto.imagem_url)!} alt={produto.titulo} className="h-14 w-14 object-cover" />
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate font-serif tracking-[0.15em] text-white">
          {produto.titulo} {!produto.ativo && <span className={ui.micro}>(oculto)</span>}
        </p>
        <p className={`mt-2 ${ui.micro}`}>
          R$ {(produto.preco_centavos / 100).toFixed(2).replace(".", ",")}
          {produto.controlar_estoque
            ? produto.estoque > 0
              ? ` · ${produto.estoque} em estoque`
              : " · esgotado"
            : " · estoque livre"}
        </p>
      </div>
      <button type="button" aria-label="Editar" className="text-white/40 transition-colors hover:text-white" onClick={() => setEditando(true)}>
        <Edit2 className="size-4" />
      </button>
      <button type="button" aria-label="Excluir" className="text-white/40 transition-colors hover:text-red-400" onClick={onRemover}>
        <Trash2 className="size-4" />
      </button>
    </div>
  );
}
