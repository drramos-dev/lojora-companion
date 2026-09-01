import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type Json = Record<string, unknown>;

export type ProdutoPublico = {
  id: string;
  slug: string;
  titulo: string;
  descricao: string | null;
  preco_centavos: number;
  preco_antigo_centavos: number | null;
  imagem_url: string | null;
  imagens: Array<{ url: string; alt: string | null }>;
  variantes: Array<{ id: string; titulo: string; preco_centavos: number | null }>;
  estoque: number;
  controlar_estoque: boolean;
  categoria_id: string | null;
  colecao_id: string | null;
  destaque: boolean;
};

export type LojaPublica = {
  id: string;
  slug: string;
  nome: string;
  logo_url: string | null;
  cor_principal: string;
  whatsapp: string | null;
  instagram: string | null;
  facebook: string | null;
  anuncio_topo: string | null;
  aviso_carrinho: string | null;
  icone_carrinho: string | null;
  hero_titulo: string | null;
  hero_subtitulo: string | null;
  hero_imagem: string | null;
  rodape_texto: string | null;
  tema: Json;
  contato: Json;
  social: Json;
  menus: Json;
  rodape: Json;
  secoes: Array<{ kind: string; position: number; enabled: boolean; data: Json }>;
  categorias: Array<{ id: string; slug: string; nome: string; imagem: string | null }>;
  colecoes: Array<{ id: string; slug: string; nome: string; imagem: string | null }>;
  produtos: ProdutoPublico[];
  banners: Array<{ id: string; imagem_url: string; link: string | null }>;
};

export function createPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const url = process.env["SUPABASE_URL"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) {
          h.delete("Authorization");
        }
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

function obj(value: unknown): Json {
  return value && typeof value === "object" && !Array.isArray(value) ? (value as Json) : {};
}

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/** Resolve o slug pedido (ou um alias antigo) para o tenant canônico. */
type TenantBase = {
  id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  description: string | null;
  status: string;
};

export async function carregarLojaPublica(slugPedido: string): Promise<LojaPublica | null> {
  const supabase = createPublicClient();

  const colunas = "id, slug, name, logo_url, description, status";
  let tenant: TenantBase | null = null;

  const direto = await supabase
    .from("tenants")
    .select(colunas)
    .eq("slug", slugPedido)
    .eq("status", "active")
    .maybeSingle();
  tenant = (direto.data as TenantBase | null) ?? null;

  if (!tenant) {
    const { data: alias } = await supabase
      .from("tenant_slug_aliases")
      .select("tenant_id")
      .eq("slug", slugPedido)
      .maybeSingle();
    if (!alias) return null;
    const viaAlias = await supabase
      .from("tenants")
      .select(colunas)
      .eq("id", alias.tenant_id)
      .eq("status", "active")
      .maybeSingle();
    tenant = (viaAlias.data as TenantBase | null) ?? null;
  }

  if (!tenant) return null;

  const [{ data: settings }, { data: sections }, { data: categorias }, { data: colecoes }, { data: produtos }] =
    await Promise.all([
      supabase
        .from("tenant_settings")
        .select("theme, contact, social, menus, footer, checkout")
        .eq("tenant_id", tenant.id)
        .maybeSingle(),
      supabase
        .from("tenant_sections")
        .select("kind, position, enabled, data")
        .eq("tenant_id", tenant.id)
        .order("position", { ascending: true }),
      supabase
        .from("categories")
        .select("id, slug, name, image_url, position")
        .eq("tenant_id", tenant.id)
        .eq("is_active", true)
        .order("position", { ascending: true }),
      supabase
        .from("collections")
        .select("id, slug, name, image_url, position")
        .eq("tenant_id", tenant.id)
        .eq("is_active", true)
        .order("position", { ascending: true }),
      supabase
        .from("products")
        .select(
          "id, slug, title, description, price_cents, compare_at_cents, image_url, is_featured, position, category_id, collection_id, product_images(url, alt, position), product_variants(id, title, price_cents, position), inventory(quantity, track)",
        )
        .eq("tenant_id", tenant.id)
        .eq("is_active", true)
        .order("position", { ascending: true }),
    ]);

  const theme = obj(settings?.theme);
  const contact = obj(settings?.contact);
  const social = obj(settings?.social);
  const checkout = obj(settings?.checkout);
  const footer = obj(settings?.footer);

  const secoes = (sections ?? []).map((s) => ({
    kind: s.kind,
    position: s.position,
    enabled: s.enabled,
    data: obj(s.data),
  }));
  const secao = (kind: string) => secoes.find((s) => s.kind === kind && s.enabled) ?? null;

  const announcement = secao("announcement");
  const hero = secao("hero");
  const editorial = secao("editorial");

  const banners: LojaPublica["banners"] = [];
  const heroImg = str(hero?.data["image"]);
  if (heroImg) banners.push({ id: "hero", imagem_url: heroImg, link: null });
  const editorialImg = str(editorial?.data["image"]);
  if (editorialImg) banners.push({ id: "editorial", imagem_url: editorialImg, link: null });

  const listaProdutos: ProdutoPublico[] = (produtos ?? []).map((p) => {
    const imagens = (p.product_images ?? [])
      .slice()
      .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
      .map((i) => ({ url: i.url, alt: i.alt }));
    const inv = Array.isArray(p.inventory) ? p.inventory[0] : p.inventory;
    return {
      id: p.id,
      slug: p.slug,
      titulo: p.title,
      descricao: p.description,
      preco_centavos: p.price_cents,
      preco_antigo_centavos: p.compare_at_cents,
      imagem_url: p.image_url ?? imagens[0]?.url ?? null,
      imagens,
      variantes: (p.product_variants ?? [])
        .slice()
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0))
        .map((v) => ({ id: v.id, titulo: v.title, preco_centavos: v.price_cents })),
      estoque: inv?.quantity ?? 0,
      controlar_estoque: inv?.track ?? false,
      categoria_id: p.category_id,
      colecao_id: p.collection_id,
      destaque: p.is_featured,
    };
  });

  return {
    id: tenant.id,
    slug: tenant.slug,
    nome: tenant.name,
    logo_url: tenant.logo_url,
    cor_principal: str(theme["primary"]) ?? str(theme["accent"]) ?? "#111111",
    whatsapp: str(contact["whatsapp"]),
    instagram: str(social["instagram"]),
    facebook: str(social["facebook"]),
    anuncio_topo: str(announcement?.data["text"]),
    aviso_carrinho: str(checkout["cartNotice"]),
    icone_carrinho: str(checkout["cartIcon"]) ?? str(theme["cartIcon"]),
    hero_titulo: str(hero?.data["title"]),
    hero_subtitulo: str(hero?.data["subtitle"]),
    hero_imagem: heroImg,
    rodape_texto: str(footer["note"]),
    tema: theme,
    contato: contact,
    social,
    menus: obj(settings?.menus),
    rodape: footer,
    secoes,
    categorias: (categorias ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      nome: c.name,
      imagem: c.image_url,
    })),
    colecoes: (colecoes ?? []).map((c) => ({
      id: c.id,
      slug: c.slug,
      nome: c.name,
      imagem: c.image_url,
    })),
    produtos: listaProdutos,
    banners,
  };
}

export const listarLojas = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("tenants")
    .select("slug, name, logo_url")
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(24);
  return (data ?? []).map((t) => ({ slug: t.slug, nome: t.name, logo_url: t.logo_url }));
});
