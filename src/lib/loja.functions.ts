import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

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
  hero_titulo: string | null;
  hero_subtitulo: string | null;
  rodape_texto: string | null;
  produtos: Array<{
    id: string;
    titulo: string;
    descricao: string | null;
    preco_centavos: number;
    preco_antigo_centavos: number | null;
    imagem_url: string | null;
    estoque: number;
    controlar_estoque: boolean;
  }>;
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

export async function carregarLojaPublica(slug: string): Promise<LojaPublica | null> {
  const supabase = createPublicClient();
  const { data: loja } = await supabase
    .from("lojas")
    .select(
      "id, slug, nome, logo_url, cor_principal, whatsapp, instagram, facebook, anuncio_topo, aviso_carrinho, hero_titulo, hero_subtitulo, rodape_texto",
    )
    .eq("slug", slug)
    .eq("publicada", true)
    .maybeSingle();

  if (!loja) return null;

  const [{ data: produtos }, { data: banners }] = await Promise.all([
    supabase
      .from("produtos")
      .select(
        "id, titulo, descricao, preco_centavos, preco_antigo_centavos, imagem_url, estoque, controlar_estoque",
      )
      .eq("loja_id", loja.id)
      .eq("ativo", true)
      .order("posicao", { ascending: true }),
    supabase
      .from("banners")
      .select("id, imagem_url, link")
      .eq("loja_id", loja.id)
      .order("posicao", { ascending: true }),
  ]);

  return { ...loja, produtos: produtos ?? [], banners: banners ?? [] } as LojaPublica;
}

export const listarLojas = createServerFn({ method: "GET" }).handler(async () => {
  const supabase = createPublicClient();
  const { data } = await supabase
    .from("lojas")
    .select("slug, nome, logo_url")
    .eq("publicada", true)
    .order("created_at", { ascending: false })
    .limit(24);
  return data ?? [];
});

/* ---------------- Área do lojista ---------------- */

export const minhaLoja = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: loja } = await context.supabase
      .from("lojas")
      .select("*")
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (!loja) return { loja: null, produtos: [], banners: [] };

    const [{ data: produtos }, { data: banners }] = await Promise.all([
      context.supabase
        .from("produtos")
        .select("*")
        .eq("loja_id", loja.id)
        .order("posicao", { ascending: true }),
      context.supabase
        .from("banners")
        .select("*")
        .eq("loja_id", loja.id)
        .order("posicao", { ascending: true }),
    ]);
    return { loja, produtos: produtos ?? [], banners: banners ?? [] };
  });

const lojaInput = z.object({
  slug: z.string().regex(/^[a-z0-9][a-z0-9-]{1,40}$/, "Endereço inválido (use letras minúsculas e hífen)"),
  nome: z.string().min(1),
  logo_url: z.string().nullable().default(null),
  cor_principal: z.string().min(3),
  whatsapp: z.string().nullable().default(null),
  instagram: z.string().nullable().default(null),
  facebook: z.string().nullable().default(null),
  anuncio_topo: z.string().nullable().default(null),
  aviso_carrinho: z.string().nullable().default(null),
  hero_titulo: z.string().nullable().default(null),
  hero_subtitulo: z.string().nullable().default(null),
  rodape_texto: z.string().nullable().default(null),
  publicada: z.boolean().default(true),
});

export const salvarLoja = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => lojaInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: existente } = await context.supabase
      .from("lojas")
      .select("id")
      .eq("owner_id", context.userId)
      .maybeSingle();

    if (existente) {
      const { error } = await context.supabase.from("lojas").update(data).eq("id", existente.id);
      if (error) throw new Error(error.message);
      return { id: existente.id };
    }
    const { data: criada, error } = await context.supabase
      .from("lojas")
      .insert({ ...data, owner_id: context.userId })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: criada.id };
  });

const produtoInput = z.object({
  id: z.string().uuid().optional(),
  titulo: z.string().min(1),
  descricao: z.string().nullable().default(null),
  preco_centavos: z.number().int().min(0),
  preco_antigo_centavos: z.number().int().min(0).nullable().default(null),
  imagem_url: z.string().nullable().default(null),
  posicao: z.number().int().default(0),
  ativo: z.boolean().default(true),
  estoque: z.number().int().min(0).default(0),
  controlar_estoque: z.boolean().default(false),
});

export const salvarProduto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => produtoInput.parse(d))
  .handler(async ({ data, context }) => {
    const { data: loja } = await context.supabase
      .from("lojas")
      .select("id")
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (!loja) throw new Error("Crie sua loja antes de cadastrar produtos.");

    const { id, ...campos } = data;
    if (id) {
      const { error } = await context.supabase.from("produtos").update(campos).eq("id", id);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { data: criado, error } = await context.supabase
      .from("produtos")
      .insert({ ...campos, loja_id: loja.id })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: criado.id };
  });

export const apagarProduto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("produtos").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarBanner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        imagem_url: z.string().min(1),
        link: z.string().nullable().default(null),
        posicao: z.number().int().default(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: loja } = await context.supabase
      .from("lojas")
      .select("id")
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (!loja) throw new Error("Crie sua loja antes de adicionar banners.");
    const { error } = await context.supabase.from("banners").insert({ ...data, loja_id: loja.id });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarBanner = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.from("banners").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ---------------- Pedidos ---------------- */

export type PedidoItem = {
  produto_id: string;
  titulo: string;
  quantidade: number;
  preco_centavos: number;
  subtotal_centavos: number;
};

export const listarPedidos = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: loja } = await context.supabase
      .from("lojas")
      .select("id")
      .eq("owner_id", context.userId)
      .maybeSingle();
    if (!loja) return [];

    const { data } = await context.supabase
      .from("pedidos")
      .select("*")
      .eq("loja_id", loja.id)
      .order("created_at", { ascending: false })
      .limit(100);
    return data ?? [];
  });

export const atualizarStatusPedido = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        status: z.enum(["pendente", "pago", "enviado", "concluido", "cancelado"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase
      .from("pedidos")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
