import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Edit2, ExternalLink, Loader2, Plus, Trash2 } from "lucide-react";

import {
  apagarCategoria,
  apagarImagemProduto,
  apagarVariante,
  apagarColecao,
  apagarCupom,
  apagarProdutoTenant,
  assinarUploadMedia,
  atualizarStatusPedidoTenant,
  carregarPainel,
  criarLoja,
  meusTenants,
  registrarMedia,
  salvarCategoria,
  salvarColecao,
  salvarConfiguracoes,
  salvarCupom,
  salvarIdentidade,
  salvarImagemProduto,
  salvarProdutoTenant,
  salvarVariante,
  salvarSecao,
} from "@/lib/painel.functions";

import { supabase } from "@/integrations/supabase/client";
import { AdminShell, TabButton, ui } from "@/components/admin-shell";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Painel da loja — Lojora" },
      { name: "description", content: "Administre identidade, vitrine, catálogo e pedidos da sua loja." },
      { property: "og:title", content: "Painel da loja — Lojora" },
      { property: "og:description", content: "Administre identidade, vitrine, catálogo e pedidos da sua loja." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Painel,
});

type Aba =
  | "produtos"
  | "vitrine"
  | "categorias"
  | "colecoes"
  | "pedidos"
  | "identidade"
  | "tema"
  | "contato"
  | "clientes"
  | "cupons";

type Json = Record<string, unknown>;

function midia(url: string | null | undefined) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url) || url.startsWith("/")) return url;
  return `/api/public/media/${url}`;
}

function brl(cents: number) {
  return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
}
function reais(cents: number | null | undefined) {
  return cents == null ? "" : (cents / 100).toFixed(2);
}
function slugify(v: string) {
  return v
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
function obj(v: unknown): Json {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Json) : {};
}
function txt(v: unknown) {
  return typeof v === "string" ? v : "";
}

const ROTULO_SECAO: Record<string, string> = {
  announcement: "Aviso do topo",
  hero: "Destaque principal",
  categories: "Categorias",
  new: "Lançamentos",
  featured: "Destaques",
  editorial: "Editorial",
  bestsellers: "Mais vendidos",
  inspiration: "Inspire-se",
  benefits: "Benefícios",
  newsletter: "Newsletter",
};

function Painel() {
  const qc = useQueryClient();
  const listarTenants = useServerFn(meusTenants);
  const buscarPainel = useServerFn(carregarPainel);
  const novaLoja = useServerFn(criarLoja);
  const assinar = useServerFn(assinarUploadMedia);
  const registrar = useServerFn(registrarMedia);

  const { data: lojas, isLoading: carregandoLojas } = useQuery({
    queryKey: ["meus-tenants"],
    queryFn: () => listarTenants(),
  });

  const [tenantId, setTenantId] = useState<string | null>(null);
  useEffect(() => {
    if (!lojas?.length) return;
    // garante que o tenant selecionado ainda pertence ao usuário logado
    if (!tenantId || !lojas.some((l) => l.id === tenantId)) setTenantId(lojas[0]!.id);
  }, [lojas, tenantId]);

  const tenantValido = !!tenantId && !!lojas?.some((l) => l.id === tenantId);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["painel", tenantId],
    queryFn: () => buscarPainel({ data: { tenantId: tenantId! } }),
    enabled: tenantValido,
    retry: false,
    throwOnError: false,
  });

  const [aba, setAba] = useState<Aba>("produtos");
  const recarregar = () => qc.invalidateQueries({ queryKey: ["painel", tenantId] });


  async function upload(file: File) {
    if (!tenantId) throw new Error("Selecione uma loja");
    const { path, token, publicPath } = await assinar({ data: { tenantId, filename: file.name } });
    const { error } = await supabase.storage.from("tenant-media").uploadToSignedUrl(path, token, file);
    if (error) throw new Error(error.message);
    await registrar({ data: { tenantId, path, size_bytes: file.size } });
    return publicPath;
  }

  const abas: { id: Aba; nome: string }[] = [
    { id: "produtos", nome: "Produtos" },
    { id: "vitrine", nome: "Vitrine" },
    { id: "categorias", nome: "Categorias" },
    { id: "colecoes", nome: "Coleções" },
    { id: "pedidos", nome: "Pedidos" },
    { id: "identidade", nome: "Identidade" },
    { id: "tema", nome: "Tema" },
    { id: "contato", nome: "Contato & Rodapé" },
    { id: "clientes", nome: "Clientes" },
    { id: "cupons", nome: "Cupons" },
  ];

  const semLoja = !carregandoLojas && !lojas?.length;

  return (
    <AdminShell
      titulo={data?.tenant ? `Painel ${data.tenant.name}` : semLoja ? "Criar sua loja" : "Painel"}
      onSair={async () => {
        await qc.cancelQueries();
        qc.clear();
        await supabase.auth.signOut();
        window.location.href = "/auth";
      }}
      tabs={
        semLoja || carregandoLojas
          ? undefined
          : abas.map((a) => (
              <TabButton key={a.id} ativo={aba === a.id} onClick={() => setAba(a.id)}>
                {a.nome}
              </TabButton>
            ))
      }

    >
      {carregandoLojas ? (
        <div className="flex justify-center py-24">
          <Loader2 className="size-6 animate-spin text-white/20" />
        </div>
      ) : semLoja ? (
        <NovaLojaForm
          onCriar={async (nome, slug) => {
            const { id } = await novaLoja({ data: { nome, slug } });
            // cache determinístico: já mostra o painel da nova loja sem esperar refetch
            qc.setQueryData(["meus-tenants"], (antigo: unknown) => {
              const atual = Array.isArray(antigo) ? antigo : [];
              if (atual.some((l: { id: string }) => l.id === id)) return atual;
              return [
                ...atual,
                { id, role: "owner", slug, nome, status: "active", logo_url: null },
              ];
            });
            setTenantId(id);
            setAba("identidade");
            void qc.invalidateQueries({ queryKey: ["meus-tenants"] });
            void qc.invalidateQueries({ queryKey: ["painel", id] });
          }}
        />
      ) : (

        <div className="space-y-8">
          <div className="flex flex-wrap items-center gap-4">
            {(lojas?.length ?? 0) > 1 && (
              <label className="flex items-center gap-3">
                <span className={ui.label}>Loja</span>
                <select className={ui.input} value={tenantId ?? ""} onChange={(e) => setTenantId(e.target.value)}>
                  {(lojas ?? []).map((l) => (

                    <option key={l.id} value={l.id}>
                      {l.nome}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {data?.tenant && (
              <a className={ui.secondary} href={`/loja/${data.tenant.slug}`} target="_blank" rel="noreferrer">
                Ver loja <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>

          {error ? (
            <div className="space-y-4 py-16 text-center">
              <p className="text-sm text-white/60">
                Não foi possível carregar esta loja. Ela pode ter sido removida ou seu acesso mudou.
              </p>
              <button
                className={ui.secondary}
                onClick={() => {
                  qc.invalidateQueries({ queryKey: ["meus-tenants"] });
                  void refetch();
                }}
              >
                Tentar novamente
              </button>
            </div>
          ) : isLoading || !data ? (
            <div className="flex justify-center py-24">
              <Loader2 className="size-6 animate-spin text-white/20" />
            </div>
          ) : (

            <>
              {aba === "produtos" && (
                <AbaProdutos dados={data} tenantId={tenantId!} upload={upload} recarregar={recarregar} />
              )}
              {aba === "vitrine" && (
                <AbaVitrine dados={data} tenantId={tenantId!} upload={upload} recarregar={recarregar} />
              )}
              {aba === "categorias" && (
                <AbaTaxonomia
                  tipo="categoria"
                  itens={data.categories}
                  tenantId={tenantId!}
                  upload={upload}
                  recarregar={recarregar}
                />
              )}
              {aba === "colecoes" && (
                <AbaTaxonomia
                  tipo="colecao"
                  itens={data.collections}
                  tenantId={tenantId!}
                  upload={upload}
                  recarregar={recarregar}
                />
              )}
              {aba === "pedidos" && <AbaPedidos dados={data} tenantId={tenantId!} recarregar={recarregar} />}
              {aba === "identidade" && (
                <AbaIdentidade dados={data} tenantId={tenantId!} upload={upload} recarregar={recarregar} />
              )}
              {aba === "tema" && <AbaTema dados={data} tenantId={tenantId!} recarregar={recarregar} />}
              {aba === "contato" && <AbaContato dados={data} tenantId={tenantId!} recarregar={recarregar} />}
              {aba === "clientes" && <AbaClientes dados={data} />}
              {aba === "cupons" && <AbaCupons dados={data} tenantId={tenantId!} recarregar={recarregar} />}
            </>
          )}
        </div>
      )}
    </AdminShell>
  );
}

type Dados = Awaited<ReturnType<typeof carregarPainel>>;
type Upload = (file: File) => Promise<string>;

/* ------------------------------ Nova loja ------------------------------- */

function NovaLojaForm({ onCriar }: { onCriar: (nome: string, slug: string) => Promise<void> }) {
  const [nome, setNome] = useState("");
  const [slug, setSlug] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  return (
    <form
      className={`${ui.panel} grid max-w-2xl gap-6`}
      onSubmit={async (e) => {
        e.preventDefault();
        if (salvando) return;
        setSalvando(true);
        setErro(null);
        try {
          await onCriar(nome.trim(), slug || slugify(nome));
          toast.success("Loja criada!");
        } catch (err) {
          const msg = err instanceof Error ? err.message : "Erro ao criar loja";
          setErro(msg);
          toast.error(msg);
          setSalvando(false);
        }
      }}
    >
      <h1 className={ui.title}>Criar sua loja</h1>
      <p className="text-sm text-white/50">
        Você ainda não tem uma loja. Crie a primeira para liberar o painel completo.
      </p>
      <div className="space-y-2">
        <label className={ui.label}>Nome</label>
        <input
          className={ui.input}
          value={nome}
          onChange={(e) => {
            setNome(e.target.value);
            setSlug(slugify(e.target.value));
          }}
          required
        />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Endereço (/loja/...)</label>
        <input className={ui.input} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
      </div>
      {erro && <p className="text-sm text-red-400">{erro}</p>}
      <button className={ui.primary} disabled={salvando}>
        {salvando ? "Criando..." : "Criar loja"}
      </button>
    </form>
  );
}

/* ------------------------------- Upload --------------------------------- */

function CampoImagem({
  valor,
  upload,
  onChange,
  rotulo = "Imagem",
}: {
  valor: string | null;
  upload: Upload;
  onChange: (v: string | null) => void;
  rotulo?: string;
}) {
  const [enviando, setEnviando] = useState(false);
  return (
    <div className="space-y-2">
      <label className={ui.label}>{rotulo}</label>
      <div className="flex items-center gap-4">
        {midia(valor) && <img src={midia(valor)!} alt="" className="h-14 w-14 object-cover" />}
        <label className={`${ui.secondary} cursor-pointer`}>
          {enviando ? "Enviando..." : "Enviar imagem"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              setEnviando(true);
              try {
                onChange(await upload(f));
                toast.success("Imagem enviada — salve para aplicar.");
              } catch (err) {
                toast.error(err instanceof Error ? err.message : "Falha no envio");
              } finally {
                setEnviando(false);
              }
            }}
          />
        </label>
        {valor && (
          <button type="button" className={ui.secondary} onClick={() => onChange(null)}>
            Remover
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Produtos -------------------------------- */

function AbaProdutos({
  dados,
  tenantId,
  upload,
  recarregar,
}: {
  dados: Dados;
  tenantId: string;
  upload: Upload;
  recarregar: () => void;
}) {
  const salvar = useServerFn(salvarProdutoTenant);
  const apagar = useServerFn(apagarProdutoTenant);
  const [novo, setNovo] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);

  const estoquePorProduto = useMemo(() => {
    const m = new Map<string, { quantity: number; track: boolean }>();
    dados.inventory.forEach((i) => m.set(i.product_id, { quantity: i.quantity, track: i.track }));
    return m;
  }, [dados.inventory]);

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={ui.title}>Produtos</h1>
          <p className={`mt-3 ${ui.micro}`}>{dados.products.length} itens cadastrados</p>
        </div>
        <button type="button" className={ui.primary} onClick={() => setNovo((v) => !v)}>
          <Plus className="size-3.5" /> Novo produto
        </button>
      </div>

      {novo && (
        <ProdutoForm
          dados={dados}
          tenantId={tenantId}
          upload={upload}
          posicao={dados.products.length + 1}
          onCancelar={() => setNovo(false)}
          onSalvar={async (v) => {
            await salvar({ data: { ...v, tenantId } });
            toast.success("Produto adicionado!");
            setNovo(false);
            recarregar();
          }}
        />
      )}

      {!dados.products.length && !novo && (
        <p className="py-16 text-center text-sm text-white/40">Nenhum produto cadastrado.</p>
      )}

      <div className="space-y-3">
        {dados.products.map((p) => {
          const inv = estoquePorProduto.get(p.id);
          if (editando === p.id) {
            return (
              <div key={p.id} className="space-y-4">
                <ProdutoForm
                  dados={dados}
                  tenantId={tenantId}
                  upload={upload}
                  produto={p}
                  estoque={inv?.quantity ?? 0}
                  controlar={inv?.track ?? false}
                  posicao={p.position}
                  onCancelar={() => setEditando(null)}
                  onSalvar={async (v) => {
                    await salvar({ data: { ...v, id: p.id, tenantId } });
                    toast.success("Produto atualizado!");
                    setEditando(null);
                    recarregar();
                  }}
                />
                <GaleriaProduto
                  dados={dados}
                  tenantId={tenantId}
                  produtoId={p.id}
                  upload={upload}
                  recarregar={recarregar}
                />
              </div>
            );
          }
          return (
            <div key={p.id} className={ui.row}>
              {midia(p.image_url) && <img src={midia(p.image_url)!} alt={p.title} className="h-14 w-14 object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif tracking-[0.15em] text-white">
                  {p.title} {!p.is_active && <span className={ui.micro}>(oculto)</span>}
                </p>
                <p className={`mt-2 ${ui.micro}`}>
                  {brl(p.price_cents)}
                  {inv?.track ? (inv.quantity > 0 ? ` · ${inv.quantity} em estoque` : " · esgotado") : " · estoque livre"}
                </p>
              </div>
              <button type="button" aria-label="Editar" className="text-white/40 hover:text-white" onClick={() => setEditando(p.id)}>
                <Edit2 className="size-4" />
              </button>
              <button
                type="button"
                aria-label="Excluir"
                className="text-white/40 hover:text-red-400"
                onClick={async () => {
                  await apagar({ data: { tenantId, id: p.id } });
                  recarregar();
                }}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

type ProdutoValores = {
  slug: string;
  title: string;
  description: string | null;
  sku: string | null;
  price_cents: number;
  compare_at_cents: number | null;
  category_id: string | null;
  collection_id: string | null;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  position: number;
  estoque: number;
  controlar_estoque: boolean;
  variantes: Array<{
    id?: string;
    title: string;
    sku: string | null;
    price_cents: number | null;
    position: number;
  }>;
};

function ProdutoForm({
  dados,
  upload,
  produto,
  estoque: estoqueInicial = 0,
  controlar: controlarInicial = false,
  posicao,
  onSalvar,
  onCancelar,
}: {
  dados: Dados;
  tenantId: string;
  upload: Upload;
  produto?: Dados["products"][number];
  estoque?: number;
  controlar?: boolean;
  posicao: number;
  onSalvar: (v: ProdutoValores) => Promise<void>;
  onCancelar: () => void;
}) {
  const [title, setTitle] = useState(produto?.title ?? "");
  const [slug, setSlug] = useState(produto?.slug ?? "");
  const [description, setDescription] = useState(produto?.description ?? "");
  const [sku, setSku] = useState(produto?.sku ?? "");
  const [preco, setPreco] = useState(reais(produto?.price_cents));
  const [precoAntigo, setPrecoAntigo] = useState(reais(produto?.compare_at_cents));
  const [categoria, setCategoria] = useState(produto?.category_id ?? "");
  const [colecao, setColecao] = useState(produto?.collection_id ?? "");
  const [imagem, setImagem] = useState<string | null>(produto?.image_url ?? null);
  const [ativo, setAtivo] = useState(produto?.is_active ?? true);
  const [destaque, setDestaque] = useState(produto?.is_featured ?? false);
  const [posicaoCampo, setPosicaoCampo] = useState(String(produto?.position ?? posicao));
  const [estoque, setEstoque] = useState(String(estoqueInicial));
  const [controlar, setControlar] = useState(controlarInicial);
  const variantesIniciais = useMemo(
    () =>
      produto
        ? dados.variants
            .filter((v) => v.product_id === produto.id)
            .sort((a, b) => a.position - b.position)
            .map((v) => ({ id: v.id, title: v.title, sku: v.sku ?? "", preco: reais(v.price_cents) }))
        : [],
    [dados.variants, produto],
  );
  const [variantes, setVariantes] = useState<Array<{ id?: string; title: string; sku: string; preco: string }>>(variantesIniciais);
  const [tipoOpcao, setTipoOpcao] = useState<"Tamanho" | "Letra">("Tamanho");
  const [novaOpcao, setNovaOpcao] = useState("");
  const [salvando, setSalvando] = useState(false);

  return (
    <form
      className={`${ui.panel} grid gap-6 md:grid-cols-2`}
      onSubmit={async (e) => {
        e.preventDefault();
        setSalvando(true);
        try {
          await onSalvar({
            slug: slug || slugify(title),
            title,
            description: description || null,
            sku: sku || null,
            price_cents: Math.round(Number(preco || 0) * 100),
            compare_at_cents: precoAntigo ? Math.round(Number(precoAntigo) * 100) : null,
            category_id: categoria || null,
            collection_id: colecao || null,
            image_url: imagem,
            is_active: ativo,
            is_featured: destaque,
            position: Math.max(0, Math.round(Number(posicaoCampo || 0))),
            estoque: Math.max(0, Math.round(Number(estoque || 0))),
            controlar_estoque: controlar,
            variantes: variantes.map((v, position) => ({
              ...(v.id ? { id: v.id } : {}),
              title: v.title.trim(),
              sku: v.sku.trim() || null,
              price_cents: v.preco ? Math.round(Number(v.preco) * 100) : null,
              position,
            })),
          });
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
        <input
          className={ui.input}
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (!produto) setSlug(slugify(e.target.value));
          }}
          required
        />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Endereço do produto</label>
        <input className={ui.input} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Preço (R$)</label>
        <input className={ui.input} type="number" step="0.01" min="0" value={preco} onChange={(e) => setPreco(e.target.value)} required />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Preço anterior (opcional)</label>
        <input className={ui.input} type="number" step="0.01" min="0" value={precoAntigo} onChange={(e) => setPrecoAntigo(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>SKU</label>
        <input className={ui.input} value={sku} onChange={(e) => setSku(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Posição</label>
        <input className={ui.input} type="number" min="0" value={posicaoCampo} onChange={(e) => setPosicaoCampo(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Categoria</label>
        <select className={ui.input} value={categoria} onChange={(e) => setCategoria(e.target.value)}>
          <option value="">Sem categoria</option>
          {dados.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Coleção</label>
        <select className={ui.input} value={colecao} onChange={(e) => setColecao(e.target.value)}>
          <option value="">Sem coleção</option>
          {dados.collections.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div className="md:col-span-2">
        <CampoImagem valor={imagem} upload={upload} onChange={setImagem} rotulo="Foto principal" />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={ui.label}>Descrição</label>
        <textarea className={`${ui.input} min-h-24`} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="space-y-3 md:col-span-2">
        <label className={ui.label}>Letras ou tamanhos</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <select className={`${ui.input} sm:max-w-40`} value={tipoOpcao} onChange={(e) => setTipoOpcao(e.target.value as "Tamanho" | "Letra")}>
            <option value="Tamanho">Tamanho</option>
            <option value="Letra">Letra</option>
          </select>
          <input
            className={ui.input}
            value={novaOpcao}
            onChange={(e) => setNovaOpcao(e.target.value)}
            placeholder={tipoOpcao === "Letra" ? "Ex.: A, B, C" : "Ex.: 16, 17, 18"}
          />
          <button
            type="button"
            className={ui.secondary}
            onClick={() => {
              const novas = novaOpcao
                .split(",")
                .map((valor) => valor.trim())
                .filter(Boolean)
                .filter((valor) => !variantes.some((v) => v.title.toLocaleLowerCase() === valor.toLocaleLowerCase()));
              if (!novas.length) return;
              setVariantes((atuais) => [...atuais, ...novas.map((title) => ({ title, sku: "", preco: "" }))]);
              setNovaOpcao("");
            }}
          >
            <Plus className="size-3.5" /> Adicionar opções
          </button>
        </div>
        <p className={ui.micro}>Separe várias opções por vírgula. Elas são salvas junto com o produto.</p>
        {!!variantes.length && (
          <div className="flex flex-wrap gap-2">
            {variantes.map((variante, index) => (
              <span key={`${variante.title}-${index}`} className="inline-flex items-center gap-2 border border-white/15 px-3 py-2 text-xs text-white">
                {variante.title}
                <button type="button" aria-label={`Remover ${variante.title}`} className="text-white/50 hover:text-red-400" onClick={() => setVariantes((atuais) => atuais.filter((_, i) => i !== index))}>×</button>
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Estoque</label>
        <input className={ui.input} type="number" min="0" value={estoque} onChange={(e) => setEstoque(e.target.value)} disabled={!controlar} />
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={controlar} onChange={(e) => setControlar(e.target.checked)} className="size-4 accent-white" />
          <span className={ui.label}>Controlar estoque</span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={ativo} onChange={(e) => setAtivo(e.target.checked)} className="size-4 accent-white" />
          <span className={ui.label}>Publicado</span>
        </label>
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={destaque} onChange={(e) => setDestaque(e.target.checked)} className="size-4 accent-white" />
          <span className={ui.label}>Destaque</span>
        </label>
      </div>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className={ui.primary} disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" className={ui.secondary} onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

function GaleriaProduto({
  dados,
  tenantId,
  produtoId,
  upload,
  recarregar,
}: {
  dados: Dados;
  tenantId: string;
  produtoId: string;
  upload: Upload;
  recarregar: () => void;
}) {
  const salvarImagem = useServerFn(salvarImagemProduto);
  const apagarImagem = useServerFn(apagarImagemProduto);
  const [enviando, setEnviando] = useState(false);
  const imagens = dados.images.filter((i) => i.product_id === produtoId);

  return (
    <div className={`${ui.panel} space-y-4`}>
      <h3 className="font-serif text-xs uppercase tracking-[0.3em] text-white">Galeria de fotos</h3>
      <div className="flex flex-wrap gap-3">
        {imagens.map((img) => (
          <div key={img.id} className="relative">
            {midia(img.url) && <img src={midia(img.url)!} alt={img.alt ?? ""} className="h-20 w-20 object-cover" />}
            <button
              type="button"
              aria-label="Remover foto"
              className="absolute -right-2 -top-2 bg-black p-1 text-white/60 hover:text-red-400"
              onClick={async () => {
                await apagarImagem({ data: { tenantId, id: img.id } });
                recarregar();
              }}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}
        {!imagens.length && <p className={ui.micro}>Nenhuma foto adicional.</p>}
      </div>
      <label className={`${ui.secondary} inline-flex cursor-pointer`}>
        {enviando ? "Enviando..." : "Adicionar foto"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setEnviando(true);
            try {
              const url = await upload(f);
              if (url) {
                await salvarImagem({
                  data: { tenantId, product_id: produtoId, url, alt: null, position: imagens.length },
                });
                toast.success("Foto adicionada!");
                recarregar();
              }
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Falha no envio");
            } finally {
              setEnviando(false);
            }
          }}
        />
      </label>
    </div>
  );
}

function VariantesProduto({
  dados,
  tenantId,
  produtoId,
  recarregar,
}: {
  dados: Dados;
  tenantId: string;
  produtoId: string;
  recarregar: () => void;
}) {
  const salvar = useServerFn(salvarVariante);
  const apagar = useServerFn(apagarVariante);
  const variantes = dados.variants.filter((v) => v.product_id === produtoId);
  const [titulo, setTitulo] = useState("");
  const [sku, setSku] = useState("");
  const [preco, setPreco] = useState("");
  const [salvando, setSalvando] = useState(false);

  return (
    <div className={`${ui.panel} space-y-4`}>
      <h3 className="font-serif text-xs uppercase tracking-[0.3em] text-white">Variantes</h3>
      <div className="space-y-2">
        {variantes.map((v) => (
          <div key={v.id} className={ui.row}>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-white">{v.title}</p>
              <p className={`mt-1 ${ui.micro}`}>
                {v.sku ? `${v.sku} · ` : ""}
                {v.price_cents != null ? brl(v.price_cents) : "preço do produto"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Excluir variante"
              className="text-white/40 hover:text-red-400"
              onClick={async () => {
                await apagar({ data: { tenantId, id: v.id } });
                recarregar();
              }}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {!variantes.length && <p className={ui.micro}>Nenhuma variante cadastrada.</p>}
      </div>
      <div className="grid gap-3 md:grid-cols-4">
        <input className={ui.input} placeholder="Nome (ex.: Aro 18)" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
        <input className={ui.input} placeholder="SKU" value={sku} onChange={(e) => setSku(e.target.value)} />
        <input
          className={ui.input}
          type="number"
          step="0.01"
          min="0"
          placeholder="Preço (opcional)"
          value={preco}
          onChange={(e) => setPreco(e.target.value)}
        />
        <button
          type="button"
          className={ui.primary}
          disabled={salvando || !titulo.trim()}
          onClick={async () => {
            setSalvando(true);
            try {
              await salvar({
                data: {
                  tenantId,
                  product_id: produtoId,
                  title: titulo.trim(),
                  sku: sku.trim() || null,
                  price_cents: preco ? Math.round(Number(preco) * 100) : null,
                  position: variantes.length,
                },
              });
              setTitulo("");
              setSku("");
              setPreco("");
              toast.success("Variante adicionada!");
              recarregar();
            } catch (err) {
              toast.error(err instanceof Error ? err.message : "Erro ao salvar variante");
            } finally {
              setSalvando(false);
            }
          }}
        >
          <Plus className="size-3.5" /> Adicionar
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- Vitrine -------------------------------- */

function AbaVitrine({
  dados,
  tenantId,
  upload,
  recarregar,
}: {
  dados: Dados;
  tenantId: string;
  upload: Upload;
  recarregar: () => void;
}) {
  const salvar = useServerFn(salvarSecao);
  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Vitrine</h1>
        <p className={`mt-3 ${ui.micro}`}>Conteúdo da página inicial da sua loja</p>
      </div>
      <div className="space-y-4">
        {dados.sections.map((s) => (
          <SecaoForm
            key={s.id}
            secao={s}
            upload={upload}
            onSalvar={async (valores) => {
              await salvar({ data: { tenantId, id: s.id, kind: s.kind, ...valores } });
              toast.success("Seção salva!");
              recarregar();
            }}
          />
        ))}
      </div>
    </section>
  );
}

function SecaoForm({
  secao,
  upload,
  onSalvar,
}: {
  secao: Dados["sections"][number];
  upload: Upload;
  onSalvar: (v: { position: number; enabled: boolean; data: Json }) => Promise<void>;
}) {
  const [enabled, setEnabled] = useState(secao.enabled);
  const [position, setPosition] = useState(String(secao.position));
  const [dados, setDados] = useState<Json>(obj(secao.data));
  const [salvando, setSalvando] = useState(false);

  const set = (k: string, v: unknown) => setDados((d) => ({ ...d, [k]: v }));
  const imagens = Array.isArray(dados["images"]) ? (dados["images"] as Array<Json>) : [];
  const itens = Array.isArray(dados["items"]) ? (dados["items"] as Array<Json>) : [];

  return (
    <details className="border border-white/10 bg-white/5">
      <summary className="flex cursor-pointer flex-wrap items-center gap-4 px-6 py-5">
        <span className="font-serif tracking-[0.15em]">{ROTULO_SECAO[secao.kind] ?? secao.kind}</span>
        <span className={`ml-auto ${ui.micro}`}>{enabled ? "ativa" : "oculta"}</span>
      </summary>
      <form
        className="grid gap-6 border-t border-white/10 px-6 py-6 md:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault();
          setSalvando(true);
          try {
            await onSalvar({ position: Number(position || 0), enabled, data: dados });
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar seção");
          } finally {
            setSalvando(false);
          }
        }}
      >
        {secao.kind === "announcement" && (
          <div className="space-y-2 md:col-span-2">
            <label className={ui.label}>Texto do aviso</label>
            <input className={ui.input} value={txt(dados["text"])} onChange={(e) => set("text", e.target.value)} />
          </div>
        )}

        {secao.kind !== "announcement" && secao.kind !== "benefits" && (
          <>
            <div className="space-y-2">
              <label className={ui.label}>Título</label>
              <input className={ui.input} value={txt(dados["title"])} onChange={(e) => set("title", e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className={ui.label}>Subtítulo</label>
              <input className={ui.input} value={txt(dados["subtitle"])} onChange={(e) => set("subtitle", e.target.value)} />
            </div>
          </>
        )}

        {(secao.kind === "hero" || secao.kind === "editorial") && (
          <>
            <div className="md:col-span-2">
              <CampoImagem
                valor={txt(dados["image"]) || null}
                upload={upload}
                onChange={(v) => set("image", v ?? "")}
                rotulo="Imagem"
              />
            </div>
            <div className="space-y-2">
              <label className={ui.label}>Texto do botão</label>
              <input
                className={ui.input}
                value={txt(obj(dados["cta"])["label"])}
                onChange={(e) => set("cta", { ...obj(dados["cta"]), label: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className={ui.label}>Link do botão</label>
              <input
                className={ui.input}
                value={txt(obj(dados["cta"])["href"])}
                onChange={(e) => set("cta", { ...obj(dados["cta"]), href: e.target.value })}
              />
            </div>
          </>
        )}

        {secao.kind === "inspiration" && (
          <div className="space-y-3 md:col-span-2">
            <span className={ui.label}>Imagens</span>
            {imagens.map((img, i) => (
              <div key={i} className="flex items-center gap-4">
                {midia(txt(img["url"])) && <img src={midia(txt(img["url"]))!} alt="" className="h-14 w-14 object-cover" />}
                <input
                  className={ui.input}
                  value={txt(img["alt"])}
                  placeholder="Descrição da imagem"
                  onChange={(e) => {
                    const copia = imagens.slice();
                    copia[i] = { ...img, alt: e.target.value };
                    set("images", copia);
                  }}
                />
                <button
                  type="button"
                  className="text-white/40 hover:text-red-400"
                  aria-label="Remover imagem"
                  onClick={() => set("images", imagens.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            <CampoImagem
              valor={null}
              upload={upload}
              rotulo="Adicionar imagem"
              onChange={(v) => v && set("images", [...imagens, { url: v, alt: "" }])}
            />
          </div>
        )}

        {secao.kind === "benefits" && (
          <div className="space-y-3 md:col-span-2">
            <span className={ui.label}>Benefícios</span>
            {itens.map((item, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3">
                <input
                  className={`${ui.input} flex-1`}
                  value={txt(item["title"])}
                  placeholder="Título"
                  onChange={(e) => {
                    const copia = itens.slice();
                    copia[i] = { ...item, title: e.target.value };
                    set("items", copia);
                  }}
                />
                <input
                  className={`${ui.input} flex-[2]`}
                  value={txt(item["text"])}
                  placeholder="Descrição"
                  onChange={(e) => {
                    const copia = itens.slice();
                    copia[i] = { ...item, text: e.target.value };
                    set("items", copia);
                  }}
                />
                <button
                  type="button"
                  className="text-white/40 hover:text-red-400"
                  aria-label="Remover benefício"
                  onClick={() => set("items", itens.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
            <button type="button" className={ui.secondary} onClick={() => set("items", [...itens, { title: "", text: "" }])}>
              <Plus className="size-3.5" /> Adicionar benefício
            </button>
          </div>
        )}

        <div className="space-y-2">
          <label className={ui.label}>Posição</label>
          <input className={ui.input} type="number" min="0" value={position} onChange={(e) => setPosition(e.target.value)} />
        </div>
        <label className="flex items-center gap-3">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="size-4 accent-white" />
          <span className={ui.label}>Seção ativa</span>
        </label>
        <div className="md:col-span-2">
          <button type="submit" className={ui.primary} disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar seção"}
          </button>
        </div>
      </form>
    </details>
  );
}

/* --------------------- Categorias / coleções ---------------------------- */

function AbaTaxonomia({
  tipo,
  itens,
  tenantId,
  upload,
  recarregar,
}: {
  tipo: "categoria" | "colecao";
  itens: Dados["categories"] | Dados["collections"];
  tenantId: string;
  upload: Upload;
  recarregar: () => void;
}) {
  const salvarCat = useServerFn(salvarCategoria);
  const salvarCol = useServerFn(salvarColecao);
  const apagarCat = useServerFn(apagarCategoria);
  const apagarCol = useServerFn(apagarColecao);
  const [novo, setNovo] = useState(false);
  const [editando, setEditando] = useState<string | null>(null);

  const salvar = async (v: Record<string, unknown>, id?: string) => {
    const payload = { ...v, tenantId, ...(id ? { id } : {}) };
    if (tipo === "categoria") await salvarCat({ data: payload as never });
    else await salvarCol({ data: payload as never });
    toast.success("Salvo!");
    setNovo(false);
    setEditando(null);
    recarregar();
  };
  const apagar = async (id: string) => {
    if (tipo === "categoria") await apagarCat({ data: { tenantId, id } });
    else await apagarCol({ data: { tenantId, id } });
    recarregar();
  };

  const rotulo = tipo === "categoria" ? "Categorias" : "Coleções";

  return (
    <section className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={ui.title}>{rotulo}</h1>
          <p className={`mt-3 ${ui.micro}`}>{itens.length} cadastradas</p>
        </div>
        <button type="button" className={ui.primary} onClick={() => setNovo((v) => !v)}>
          <Plus className="size-3.5" /> Nova
        </button>
      </div>

      {novo && <TaxonomiaForm upload={upload} posicao={itens.length + 1} onSalvar={(v) => salvar(v)} onCancelar={() => setNovo(false)} />}

      <div className="space-y-3">
        {itens.map((c) =>
          editando === c.id ? (
            <TaxonomiaForm
              key={c.id}
              item={c}
              upload={upload}
              posicao={c.position}
              onSalvar={(v) => salvar(v, c.id)}
              onCancelar={() => setEditando(null)}
            />
          ) : (
            <div key={c.id} className={ui.row}>
              {midia(c.image_url) && <img src={midia(c.image_url)!} alt={c.name} className="h-14 w-14 object-cover" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif tracking-[0.15em] text-white">
                  {c.name} {!c.is_active && <span className={ui.micro}>(oculta)</span>}
                </p>
                <p className={`mt-2 ${ui.micro}`}>/{c.slug}</p>
              </div>
              <button type="button" aria-label="Editar" className="text-white/40 hover:text-white" onClick={() => setEditando(c.id)}>
                <Edit2 className="size-4" />
              </button>
              <button type="button" aria-label="Excluir" className="text-white/40 hover:text-red-400" onClick={() => apagar(c.id)}>
                <Trash2 className="size-4" />
              </button>
            </div>
          ),
        )}
      </div>
    </section>
  );
}

function TaxonomiaForm({
  item,
  upload,
  posicao,
  onSalvar,
  onCancelar,
}: {
  item?: { name: string; slug: string; description: string | null; image_url: string | null; position: number; is_active: boolean };
  upload: Upload;
  posicao: number;
  onSalvar: (v: Record<string, unknown>) => Promise<void>;
  onCancelar: () => void;
}) {
  const [name, setName] = useState(item?.name ?? "");
  const [slug, setSlug] = useState(item?.slug ?? "");
  const [description, setDescription] = useState(item?.description ?? "");
  const [image, setImage] = useState<string | null>(item?.image_url ?? null);
  const [position, setPosition] = useState(String(item?.position ?? posicao));
  const [isActive, setIsActive] = useState(item?.is_active ?? true);
  const [salvando, setSalvando] = useState(false);

  return (
    <form
      className={`${ui.panel} grid gap-6 md:grid-cols-2`}
      onSubmit={async (e) => {
        e.preventDefault();
        setSalvando(true);
        try {
          await onSalvar({
            name,
            slug: slug || slugify(name),
            description: description || null,
            image_url: image,
            position: Number(position || 0),
            is_active: isActive,
          });
        } catch (err) {
          toast.error(err instanceof Error ? err.message : "Erro ao salvar");
        } finally {
          setSalvando(false);
        }
      }}
    >
      <div className="space-y-2">
        <label className={ui.label}>Nome</label>
        <input
          className={ui.input}
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!item) setSlug(slugify(e.target.value));
          }}
          required
        />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Endereço</label>
        <input className={ui.input} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
      </div>
      <div className="md:col-span-2">
        <CampoImagem valor={image} upload={upload} onChange={setImage} />
      </div>
      <div className="space-y-2 md:col-span-2">
        <label className={ui.label}>Descrição</label>
        <textarea className={`${ui.input} min-h-20`} value={description} onChange={(e) => setDescription(e.target.value)} />
      </div>
      <div className="space-y-2">
        <label className={ui.label}>Posição</label>
        <input className={ui.input} type="number" min="0" value={position} onChange={(e) => setPosition(e.target.value)} />
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="size-4 accent-white" />
        <span className={ui.label}>Ativa</span>
      </label>
      <div className="flex gap-3 md:col-span-2">
        <button type="submit" className={ui.primary} disabled={salvando}>
          {salvando ? "Salvando..." : "Salvar"}
        </button>
        <button type="button" className={ui.secondary} onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/* -------------------------------- Pedidos -------------------------------- */

function AbaPedidos({ dados, tenantId, recarregar }: { dados: Dados; tenantId: string; recarregar: () => void }) {
  const setStatus = useServerFn(atualizarStatusPedidoTenant);
  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Pedidos</h1>
        <p className={`mt-3 ${ui.micro}`}>{dados.orders.length} pedidos recebidos</p>
      </div>
      {!dados.orders.length ? (
        <p className="py-16 text-center text-sm text-white/40">Nenhum pedido ainda.</p>
      ) : (
        <div className="space-y-3">
          {dados.orders.map((o) => (
            <details key={o.id} className="border border-white/10 bg-white/5">
              <summary className="flex cursor-pointer flex-wrap items-center gap-4 px-6 py-5">
                <span className="font-serif tracking-[0.15em]">{o.number}</span>
                <span className="text-sm font-light text-white/60">{o.contact_email ?? "—"}</span>
                <span className="ml-auto text-sm font-light">{brl(o.total_cents)}</span>
                <span className={ui.micro}>{o.status}</span>
              </summary>
              <div className="space-y-4 border-t border-white/10 px-6 py-5">
                <p className={ui.micro}>{new Date(o.created_at).toLocaleString("pt-BR")}</p>
                <div className="space-y-1 text-sm font-light text-white/60">
                  {dados.orderItems
                    .filter((i) => i.order_id === o.id)
                    .map((i) => (
                      <p key={i.id}>
                        {i.quantity}x {i.title} — {brl(i.unit_price_cents * i.quantity)}
                      </p>
                    ))}
                </div>
                <div className="space-y-2">
                  <span className={ui.label}>Status</span>
                  <select
                    value={o.status}
                    className={ui.input}
                    onChange={async (e) => {
                      try {
                        await setStatus({ data: { tenantId, id: o.id, status: e.target.value as never } });
                        toast.success("Status atualizado");
                        recarregar();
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
  );
}

/* ------------------------------ Identidade ------------------------------- */

function AbaIdentidade({
  dados,
  tenantId,
  upload,
  recarregar,
}: {
  dados: Dados;
  tenantId: string;
  upload: Upload;
  recarregar: () => void;
}) {
  const salvar = useServerFn(salvarIdentidade);
  const t = dados.tenant;
  const [name, setName] = useState(t.name);
  const [slug, setSlug] = useState(t.slug);
  const [description, setDescription] = useState(t.description ?? "");
  const [logo, setLogo] = useState<string | null>(t.logo_url);
  const [favicon, setFavicon] = useState<string | null>(t.favicon_url);
  const [publicada, setPublicada] = useState(t.status === "active");
  const [salvando, setSalvando] = useState(false);

  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Identidade</h1>
        <p className={`mt-3 ${ui.micro}`}>Nome, endereço e marca</p>
      </div>
      <form
        className={`${ui.panel} grid gap-6 md:grid-cols-2`}
        onSubmit={async (e) => {
          e.preventDefault();
          setSalvando(true);
          try {
            await salvar({
              data: {
                tenantId,
                name,
                slug,
                description: description || null,
                logo_url: logo,
                favicon_url: favicon,
                status: publicada ? "active" : "pending",
              },
            });
            toast.success("Identidade salva!");
            recarregar();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar");
          } finally {
            setSalvando(false);
          }
        }}
      >
        <div className="space-y-2">
          <label className={ui.label}>Nome da loja</label>
          <input className={ui.input} value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Endereço (/loja/...)</label>
          <input className={ui.input} value={slug} onChange={(e) => setSlug(slugify(e.target.value))} required />
        </div>
        <CampoImagem valor={logo} upload={upload} onChange={setLogo} rotulo="Logo" />
        <CampoImagem valor={favicon} upload={upload} onChange={setFavicon} rotulo="Favicon" />
        <div className="space-y-2 md:col-span-2">
          <label className={ui.label}>Descrição</label>
          <textarea className={`${ui.input} min-h-20`} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <label className="flex items-center gap-3 md:col-span-2">
          <input type="checkbox" checked={publicada} onChange={(e) => setPublicada(e.target.checked)} className="size-4 accent-white" />
          <span className={ui.label}>Loja publicada</span>
        </label>
        <div className="md:col-span-2">
          <button type="submit" className={ui.primary} disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </section>
  );
}

/* --------------------------------- Tema ---------------------------------- */

function AbaTema({ dados, tenantId, recarregar }: { dados: Dados; tenantId: string; recarregar: () => void }) {
  const salvar = useServerFn(salvarConfiguracoes);
  const inicial = obj(dados.settings?.theme);
  const [theme, setTheme] = useState<Json>(inicial);
  const [salvando, setSalvando] = useState(false);
  const set = (k: string, v: string) => setTheme((t) => ({ ...t, [k]: v }));

  const campos: Array<[string, string, "color" | "text"]> = [
    ["primary", "Cor principal", "color"],
    ["accent", "Cor de destaque", "color"],
    ["background", "Fundo", "color"],
    ["foreground", "Texto", "color"],
    ["muted", "Cor suave", "color"],
    ["primaryForeground", "Texto sobre a cor principal", "color"],
    ["headingFont", "Fonte dos títulos", "text"],
    ["bodyFont", "Fonte do texto", "text"],
    ["radius", "Arredondamento (ex: 0.5rem)", "text"],
  ];

  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Tema</h1>
        <p className={`mt-3 ${ui.micro}`}>Cores e tipografia da vitrine</p>
      </div>
      <form
        className={`${ui.panel} grid gap-6 md:grid-cols-3`}
        onSubmit={async (e) => {
          e.preventDefault();
          setSalvando(true);
          try {
            await salvar({ data: { tenantId, theme } });
            toast.success("Tema salvo!");
            recarregar();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar");
          } finally {
            setSalvando(false);
          }
        }}
      >
        {campos.map(([chave, rotulo, tipo]) => (
          <div key={chave} className="space-y-2">
            <label className={ui.label}>{rotulo}</label>
            <input
              className={tipo === "color" ? `${ui.input} h-12 p-1` : ui.input}
              type={tipo === "color" ? "color" : "text"}
              value={txt(theme[chave]) || (tipo === "color" ? "#111111" : "")}
              onChange={(e) => set(chave, e.target.value)}
            />
          </div>
        ))}
        <div className="md:col-span-3">
          <button type="submit" className={ui.primary} disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar tema"}
          </button>
        </div>
      </form>
    </section>
  );
}

/* --------------------- Contato, menus, rodapé, checkout ------------------ */

function AbaContato({ dados, tenantId, recarregar }: { dados: Dados; tenantId: string; recarregar: () => void }) {
  const salvar = useServerFn(salvarConfiguracoes);
  const [contact, setContact] = useState<Json>(obj(dados.settings?.contact));
  const [social, setSocial] = useState<Json>(obj(dados.settings?.social));
  const [footer, setFooter] = useState<Json>(obj(dados.settings?.footer));
  const [checkout, setCheckout] = useState<Json>(obj(dados.settings?.checkout));
  const [menus, setMenus] = useState<Json>(obj(dados.settings?.menus));
  const [salvando, setSalvando] = useState(false);

  const main = Array.isArray(menus["main"]) ? (menus["main"] as Array<Json>) : [];
  const colunas = Array.isArray(footer["columns"]) ? (footer["columns"] as Array<Json>) : [];

  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Contato & Rodapé</h1>
        <p className={`mt-3 ${ui.micro}`}>Atendimento, redes sociais, menu, rodapé e checkout</p>
      </div>
      <form
        className={`${ui.panel} grid gap-6 md:grid-cols-2`}
        onSubmit={async (e) => {
          e.preventDefault();
          setSalvando(true);
          try {
            await salvar({ data: { tenantId, contact, social, footer, checkout, menus } });
            toast.success("Configurações salvas!");
            recarregar();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar");
          } finally {
            setSalvando(false);
          }
        }}
      >
        <div className="space-y-2">
          <label className={ui.label}>WhatsApp (ex: 5511999999999)</label>
          <input className={ui.input} value={txt(contact["whatsapp"])} onChange={(e) => setContact({ ...contact, whatsapp: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>E-mail</label>
          <input className={ui.input} value={txt(contact["email"])} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Telefone</label>
          <input className={ui.input} value={txt(contact["phone"])} onChange={(e) => setContact({ ...contact, phone: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Instagram (link)</label>
          <input className={ui.input} value={txt(social["instagram"])} onChange={(e) => setSocial({ ...social, instagram: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Facebook (link)</label>
          <input className={ui.input} value={txt(social["facebook"])} onChange={(e) => setSocial({ ...social, facebook: e.target.value })} />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>TikTok (link)</label>
          <input className={ui.input} value={txt(social["tiktok"])} onChange={(e) => setSocial({ ...social, tiktok: e.target.value })} />
        </div>

        <div className="space-y-3 md:col-span-2">
          <span className={ui.label}>Menu principal</span>
          {main.map((m, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3">
              <input
                className={`${ui.input} flex-1`}
                placeholder="Nome"
                value={txt(m["label"])}
                onChange={(e) => {
                  const copia = main.slice();
                  copia[i] = { ...m, label: e.target.value };
                  setMenus({ ...menus, main: copia });
                }}
              />
              <input
                className={`${ui.input} flex-1`}
                placeholder="Link"
                value={txt(m["href"])}
                onChange={(e) => {
                  const copia = main.slice();
                  copia[i] = { ...m, href: e.target.value };
                  setMenus({ ...menus, main: copia });
                }}
              />
              <button
                type="button"
                aria-label="Remover item do menu"
                className="text-white/40 hover:text-red-400"
                onClick={() => setMenus({ ...menus, main: main.filter((_, j) => j !== i) })}
              >
                <Trash2 className="size-4" />
              </button>
            </div>
          ))}
          <button type="button" className={ui.secondary} onClick={() => setMenus({ ...menus, main: [...main, { label: "", href: "" }] })}>
            <Plus className="size-3.5" /> Adicionar item
          </button>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className={ui.label}>Texto do rodapé</label>
          <textarea className={`${ui.input} min-h-20`} value={txt(footer["note"])} onChange={(e) => setFooter({ ...footer, note: e.target.value })} />
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className={ui.label}>Sobre a loja (rodapé)</label>
          <textarea className={`${ui.input} min-h-20`} value={txt(footer["about"])} onChange={(e) => setFooter({ ...footer, about: e.target.value })} />
        </div>

        <div className="space-y-3 md:col-span-2">
          <span className={ui.label}>Colunas do rodapé</span>
          {colunas.map((col, i) => {
            const links = Array.isArray(col["links"]) ? (col["links"] as Array<Json>) : [];
            const atualizar = (novo: Json) => {
              const copia = colunas.slice();
              copia[i] = novo;
              setFooter({ ...footer, columns: copia });
            };
            return (
              <div key={i} className="space-y-3 border border-white/10 p-4">
                <div className="flex items-center gap-3">
                  <input
                    className={`${ui.input} flex-1`}
                    placeholder="Título da coluna"
                    value={txt(col["title"])}
                    onChange={(e) => atualizar({ ...col, title: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label="Remover coluna"
                    className="text-white/40 hover:text-red-400"
                    onClick={() => setFooter({ ...footer, columns: colunas.filter((_, j) => j !== i) })}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
                {links.map((l, j) => (
                  <div key={j} className="flex flex-wrap items-center gap-3">
                    <input
                      className={`${ui.input} flex-1`}
                      placeholder="Nome"
                      value={txt(l["label"])}
                      onChange={(e) => {
                        const copia = links.slice();
                        copia[j] = { ...l, label: e.target.value };
                        atualizar({ ...col, links: copia });
                      }}
                    />
                    <input
                      className={`${ui.input} flex-1`}
                      placeholder="Link"
                      value={txt(l["href"])}
                      onChange={(e) => {
                        const copia = links.slice();
                        copia[j] = { ...l, href: e.target.value };
                        atualizar({ ...col, links: copia });
                      }}
                    />
                    <button
                      type="button"
                      aria-label="Remover link"
                      className="text-white/40 hover:text-red-400"
                      onClick={() => atualizar({ ...col, links: links.filter((_, k) => k !== j) })}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))}
                <button type="button" className={ui.secondary} onClick={() => atualizar({ ...col, links: [...links, { label: "", href: "" }] })}>
                  <Plus className="size-3.5" /> Adicionar link
                </button>
              </div>
            );
          })}
          <button
            type="button"
            className={ui.secondary}
            onClick={() => setFooter({ ...footer, columns: [...colunas, { title: "", links: [] }] })}
          >
            <Plus className="size-3.5" /> Adicionar coluna
          </button>
        </div>

        <div className="space-y-2 md:col-span-2">
          <label className={ui.label}>Aviso no carrinho (opcional)</label>
          <input
            className={ui.input}
            value={txt(checkout["cartNotice"])}
            placeholder="Deixe vazio para não exibir faixa no carrinho"
            onChange={(e) => setCheckout({ ...checkout, cartNotice: e.target.value })}
          />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Frete grátis a partir de (R$)</label>
          <input
            className={ui.input}
            type="number"
            min="0"
            value={txt(checkout["freeShippingFrom"])}
            onChange={(e) => setCheckout({ ...checkout, freeShippingFrom: e.target.value })}
          />
        </div>

        <div className="md:col-span-2">
          <button type="submit" className={ui.primary} disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </section>
  );
}

/* ------------------------------- Clientes -------------------------------- */

function AbaClientes({ dados }: { dados: Dados }) {
  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Clientes</h1>
        <p className={`mt-3 ${ui.micro}`}>{dados.customers.length} clientes</p>
      </div>
      {!dados.customers.length ? (
        <p className="py-16 text-center text-sm text-white/40">Nenhum cliente ainda.</p>
      ) : (
        <div className="space-y-3">
          {dados.customers.map((c) => (
            <div key={c.id} className={ui.row}>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif tracking-[0.15em] text-white">{c.full_name || c.email}</p>
                <p className={`mt-2 ${ui.micro}`}>
                  {c.email}
                  {c.phone ? ` · ${c.phone}` : ""}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* -------------------------------- Cupons --------------------------------- */

function AbaCupons({ dados, tenantId, recarregar }: { dados: Dados; tenantId: string; recarregar: () => void }) {
  const salvar = useServerFn(salvarCupom);
  const apagar = useServerFn(apagarCupom);
  const [code, setCode] = useState("");
  const [kind, setKind] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");

  return (
    <section className="space-y-8">
      <div>
        <h1 className={ui.title}>Cupons</h1>
        <p className={`mt-3 ${ui.micro}`}>{dados.coupons.length} cupons</p>
      </div>

      <form
        className={`${ui.panel} grid gap-6 md:grid-cols-4`}
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            await salvar({
              data: {
                tenantId,
                code: code.toUpperCase(),
                kind,
                value: Math.max(0, Math.round(Number(value || 0))),
                is_active: true,
                usage_limit: null,
              },
            });
            setCode("");
            toast.success("Cupom criado!");
            recarregar();
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Erro ao salvar cupom");
          }
        }}
      >
        <div className="space-y-2">
          <label className={ui.label}>Código</label>
          <input className={ui.input} value={code} onChange={(e) => setCode(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Tipo</label>
          <select className={ui.input} value={kind} onChange={(e) => setKind(e.target.value as "percent" | "fixed")}>
            <option value="percent">Percentual (%)</option>
            <option value="fixed">Valor fixo (centavos)</option>
          </select>
        </div>
        <div className="space-y-2">
          <label className={ui.label}>Valor</label>
          <input className={ui.input} type="number" min="0" value={value} onChange={(e) => setValue(e.target.value)} />
        </div>
        <div className="flex items-end">
          <button type="submit" className={ui.primary}>
            <Plus className="size-3.5" /> Criar
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {dados.coupons.map((c) => (
          <div key={c.id} className={ui.row}>
            <div className="min-w-0 flex-1">
              <p className="font-serif tracking-[0.15em] text-white">{c.code}</p>
              <p className={`mt-2 ${ui.micro}`}>
                {c.kind === "percent" ? `${c.value}%` : brl(c.value)} · {c.is_active ? "ativo" : "inativo"} · usado {c.used_count}x
              </p>
            </div>
            <button
              type="button"
              aria-label="Excluir cupom"
              className="text-white/40 hover:text-red-400"
              onClick={async () => {
                await apagar({ data: { tenantId, id: c.id } });
                recarregar();
              }}
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
