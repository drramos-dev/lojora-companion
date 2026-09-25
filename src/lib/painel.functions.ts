import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { SupabaseClient } from "@supabase/supabase-js";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database, Json } from "@/integrations/supabase/types";

/* ---------------------------------------------------------------------------
 * Painel multi-tenant: a fonte de verdade é tenant_members + RLS.
 * Nenhuma mutação age só por id — todas filtram por tenant_id validado.
 * ------------------------------------------------------------------------- */

type Supa = SupabaseClient<Database>;

const uuid = z.string().uuid();
const slugRe = /^[a-z0-9][a-z0-9-]{1,60}$/;

const PAPEIS_GESTAO = ["owner", "admin", "manager", "editor"] as const;

/**
 * Permissão via tenant_members + RLS (o usuário só enxerga as próprias filiações).
 * Não depende de RPC, que exige EXECUTE explícito e bloqueava o salvamento.
 */
async function assertManage(supabase: Supa, tenantId: string, userId: string) {
  const { data, error } = await supabase
    .from("tenant_members")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error || !data || !(PAPEIS_GESTAO as readonly string[]).includes(data.role)) {
    throw new Error("Sem permissão para administrar esta loja.");
  }
}

const jsonRecord = z.record(z.string(), z.unknown());

function asJson(v: unknown): Json {
  return v as Json;
}

/* ------------------------------- Leitura -------------------------------- */

export const meusTenants = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: membros } = await context.supabase
      .from("tenant_members")
      .select("tenant_id, role, tenants(id, slug, name, status, logo_url)")
      .eq("user_id", context.userId);

    return (membros ?? [])
      .filter((m) => m.tenants)
      .map((m) => ({
        id: m.tenant_id,
        role: m.role,
        slug: m.tenants!.slug,
        nome: m.tenants!.name,
        status: m.tenants!.status,
        logo_url: m.tenants!.logo_url,
      }));
  });

export const carregarPainel = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    const s = context.supabase;
    const tenantId = data.tenantId;

    const { data: tenant, error } = await s
      .from("tenants")
      .select("id, slug, name, description, status, logo_url, favicon_url")
      .eq("id", tenantId)
      .maybeSingle();
    if (error || !tenant) throw new Error("Loja não encontrada ou sem acesso.");

    const [
      { data: settings },
      { data: sections },
      { data: products },
      { data: images },
      { data: variants },
      { data: inventory },
      { data: categories },
      { data: collections },
      { data: orders },
      { data: orderItems },
      { data: customers },
      { data: coupons },
    ] = await Promise.all([
      s.from("tenant_settings").select("*").eq("tenant_id", tenantId).maybeSingle(),
      s.from("tenant_sections").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("products").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("product_images").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("product_variants").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("inventory").select("*").eq("tenant_id", tenantId),
      s.from("categories").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("collections").select("*").eq("tenant_id", tenantId).order("position"),
      s.from("orders").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(200),
      s.from("order_items").select("*").eq("tenant_id", tenantId),
      s.from("customers").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }).limit(200),
      s.from("coupons").select("*").eq("tenant_id", tenantId).order("created_at", { ascending: false }),
    ]);

    return {
      tenant,
      settings: settings ?? null,
      sections: sections ?? [],
      products: products ?? [],
      images: images ?? [],
      variants: variants ?? [],
      inventory: inventory ?? [],
      categories: categories ?? [],
      collections: collections ?? [],
      orders: orders ?? [],
      orderItems: orderItems ?? [],
      customers: customers ?? [],
      coupons: coupons ?? [],
    };
  });

/* ------------------------------- Loja ----------------------------------- */

export const criarLoja = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ nome: z.string().min(1).max(80), slug: z.string().regex(slugRe) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: id, error } = await context.supabase.rpc("create_tenant_with_owner", {
      _name: data.nome,
      _slug: data.slug,
    });
    if (error) {
      const msg = /slug j[áa] em uso/i.test(error.message)
        ? "Esse endereço já está em uso. Escolha outro (ex.: " + data.slug + "-oficial)."
        : error.message;
      throw new Error(msg);
    }
    return { id: id as string };
  });

export const salvarIdentidade = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        name: z.string().min(1).max(80),
        slug: z.string().regex(slugRe),
        description: z.string().max(500).nullable().default(null),
        logo_url: z.string().nullable().default(null),
        favicon_url: z.string().nullable().default(null),
        status: z.enum(["active", "suspended", "pending", "archived"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);

    const { data: conflito } = await context.supabase
      .from("tenant_slug_aliases")
      .select("tenant_id")
      .eq("slug", campos.slug)
      .maybeSingle();
    if (conflito && conflito.tenant_id !== tenantId) throw new Error("Endereço já usado por outra loja.");

    const { error } = await context.supabase.from("tenants").update(campos).eq("id", tenantId);
    if (error) throw new Error(error.message);

    await context.supabase
      .from("tenant_slug_aliases")
      .upsert({ slug: campos.slug, tenant_id: tenantId }, { onConflict: "slug" });

    return { ok: true };
  });

export const salvarConfiguracoes = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        theme: jsonRecord.optional(),
        contact: jsonRecord.optional(),
        social: jsonRecord.optional(),
        menus: jsonRecord.optional(),
        footer: jsonRecord.optional(),
        checkout: jsonRecord.optional(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    const patch = Object.fromEntries(
      Object.entries(campos).filter(([, v]) => v !== undefined).map(([k, v]) => [k, asJson(v)]),
    );
    const { error } = await context.supabase
      .from("tenant_settings")
      .upsert({ tenant_id: tenantId, ...patch }, { onConflict: "tenant_id" });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarSecao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        id: uuid.optional(),
        kind: z.string().min(1).max(40),
        position: z.number().int().min(0).default(0),
        enabled: z.boolean().default(true),
        data: jsonRecord.default({}),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, id, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    if (id) {
      const { error } = await context.supabase
        .from("tenant_sections")
        .update({ ...campos, data: asJson(campos.data) })
        .eq("id", id)
        .eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { data: criada, error } = await context.supabase
      .from("tenant_sections")
      .insert({ ...campos, data: asJson(campos.data), tenant_id: tenantId })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    return { id: criada.id };
  });

/* ------------------------------ Produtos -------------------------------- */

const produtoSchema = z.object({
  tenantId: uuid,
  id: uuid.optional(),
  slug: z.string().regex(slugRe),
  title: z.string().min(1).max(160),
  description: z.string().max(4000).nullable().default(null),
  sku: z.string().max(60).nullable().default(null),
  price_cents: z.number().int().min(0),
  compare_at_cents: z.number().int().min(0).nullable().default(null),
  category_id: uuid.nullable().default(null),
  collection_id: uuid.nullable().default(null),
  image_url: z.string().nullable().default(null),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  position: z.number().int().min(0).default(0),
  estoque: z.number().int().min(0).default(0),
  controlar_estoque: z.boolean().default(false),
  variantes: z
    .array(
      z.object({
        id: uuid.optional(),
        title: z.string().trim().min(1).max(120),
        sku: z.string().trim().max(60).nullable().default(null),
        price_cents: z.number().int().min(0).nullable().default(null),
        position: z.number().int().min(0),
      }),
    )
    .max(100)
    .default([]),
});

export const salvarProdutoTenant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => produtoSchema.parse(d))
  .handler(async ({ data, context }) => {
    const s = context.supabase;
    const { tenantId, id, estoque, controlar_estoque, variantes, ...campos } = data;
    await assertManage(s as unknown as Supa, tenantId, context.userId);

    // Categoria/coleção precisam pertencer ao mesmo tenant
    for (const [tabela, valor] of [
      ["categories", campos.category_id],
      ["collections", campos.collection_id],
    ] as const) {
      if (!valor) continue;
      const { data: ref } = await s.from(tabela).select("id").eq("id", valor).eq("tenant_id", tenantId).maybeSingle();
      if (!ref) throw new Error("Categoria ou coleção inválida para esta loja.");
    }

    let produtoId = id;
    if (id) {
      const { error } = await s.from("products").update(campos).eq("id", id).eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
    } else {
      const { data: criado, error } = await s
        .from("products")
        .insert({ ...campos, tenant_id: tenantId })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      produtoId = criado.id;
    }
    if (!produtoId) throw new Error("Não foi possível identificar o produto salvo.");

    const { data: inv } = await s
      .from("inventory")
      .select("id")
      .eq("product_id", produtoId)
      .eq("tenant_id", tenantId)
      .is("variant_id", null)
      .maybeSingle();
    if (inv) {
      await s
        .from("inventory")
        .update({ quantity: estoque, track: controlar_estoque })
        .eq("id", inv.id)
        .eq("tenant_id", tenantId);
    } else {
      await s
        .from("inventory")
        .insert({ tenant_id: tenantId, product_id: produtoId, quantity: estoque, track: controlar_estoque });
    }

    const idsMantidos = variantes.flatMap((variante) => (variante.id ? [variante.id] : []));
    let apagarVariantes = s
      .from("product_variants")
      .delete()
      .eq("product_id", produtoId)
      .eq("tenant_id", tenantId);
    if (idsMantidos.length) apagarVariantes = apagarVariantes.not("id", "in", `(${idsMantidos.join(",")})`);
    const { error: apagarVariantesErro } = await apagarVariantes;
    if (apagarVariantesErro) throw new Error(apagarVariantesErro.message);

    for (const variante of variantes) {
      const { id: varianteId, ...camposVariante } = variante;
      if (varianteId) {
        const { error: varianteErro } = await s
          .from("product_variants")
          .update(camposVariante)
          .eq("id", varianteId)
          .eq("product_id", produtoId)
          .eq("tenant_id", tenantId);
        if (varianteErro) throw new Error(varianteErro.message);
      } else {
        const { error: varianteErro } = await s.from("product_variants").insert({
          ...camposVariante,
          product_id: produtoId,
          tenant_id: tenantId,
          options: {},
        });
        if (varianteErro) throw new Error(varianteErro.message);
      }
    }

    return { id: produtoId };
  });

export const apagarProdutoTenant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    for (const tabela of ["inventory", "product_images", "product_variants"] as const) {
      await context.supabase.from(tabela).delete().eq("product_id", data.id).eq("tenant_id", data.tenantId);
    }
    const { error } = await context.supabase
      .from("products")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarImagemProduto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        product_id: uuid,
        url: z.string().min(1),
        alt: z.string().max(160).nullable().default(null),
        position: z.number().int().min(0).default(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    const { data: prod } = await context.supabase
      .from("products")
      .select("id")
      .eq("id", campos.product_id)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (!prod) throw new Error("Produto não pertence a esta loja.");
    const { error } = await context.supabase.from("product_images").insert({ ...campos, tenant_id: tenantId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarImagemProduto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    const { error } = await context.supabase
      .from("product_images")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarVariante = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        id: uuid.optional(),
        product_id: uuid,
        title: z.string().min(1).max(120),
        sku: z.string().max(60).nullable().default(null),
        price_cents: z.number().int().min(0).nullable().default(null),
        position: z.number().int().min(0).default(0),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, id, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    const { data: prod } = await context.supabase
      .from("products")
      .select("id")
      .eq("id", campos.product_id)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (!prod) throw new Error("Produto não pertence a esta loja.");
    if (id) {
      const { error } = await context.supabase
        .from("product_variants")
        .update(campos)
        .eq("id", id)
        .eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { error } = await context.supabase.from("product_variants").insert({ ...campos, tenant_id: tenantId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarVariante = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    const { error } = await context.supabase
      .from("product_variants")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* --------------------- Categorias e coleções ---------------------------- */

const taxonomia = z.object({
  tenantId: uuid,
  id: uuid.optional(),
  slug: z.string().regex(slugRe),
  name: z.string().min(1).max(80),
  description: z.string().max(500).nullable().default(null),
  image_url: z.string().nullable().default(null),
  position: z.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
});

export const salvarCategoria = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => taxonomia.extend({ parent_id: uuid.nullable().default(null) }).parse(d))
  .handler(async ({ data, context }) => {
    const { tenantId, id, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    if (campos.parent_id) {
      const { data: pai } = await context.supabase
        .from("categories")
        .select("id")
        .eq("id", campos.parent_id)
        .eq("tenant_id", tenantId)
        .maybeSingle();
      if (!pai) throw new Error("Categoria superior inválida.");
    }
    if (id) {
      const { error } = await context.supabase
        .from("categories")
        .update(campos)
        .eq("id", id)
        .eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { error } = await context.supabase.from("categories").insert({ ...campos, tenant_id: tenantId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarCategoria = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    await context.supabase
      .from("products")
      .update({ category_id: null })
      .eq("category_id", data.id)
      .eq("tenant_id", data.tenantId);
    const { error } = await context.supabase
      .from("categories")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarColecao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => taxonomia.parse(d))
  .handler(async ({ data, context }) => {
    const { tenantId, id, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    if (id) {
      const { error } = await context.supabase
        .from("collections")
        .update(campos)
        .eq("id", id)
        .eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { error } = await context.supabase.from("collections").insert({ ...campos, tenant_id: tenantId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarColecao = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    await context.supabase
      .from("products")
      .update({ collection_id: null })
      .eq("collection_id", data.id)
      .eq("tenant_id", data.tenantId);
    const { error } = await context.supabase
      .from("collections")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* -------------------------- Pedidos e cupons ---------------------------- */

export const atualizarStatusPedidoTenant = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        id: uuid,
        status: z.enum(["pendente", "pago", "enviado", "concluido", "cancelado"]),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    const { error } = await context.supabase
      .from("orders")
      .update({ status: data.status })
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const salvarCupom = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z
      .object({
        tenantId: uuid,
        id: uuid.optional(),
        code: z.string().min(2).max(40),
        kind: z.enum(["percent", "fixed"]),
        value: z.number().int().min(0),
        is_active: z.boolean().default(true),
        usage_limit: z.number().int().min(0).nullable().default(null),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { tenantId, id, ...campos } = data;
    await assertManage(context.supabase as unknown as Supa, tenantId, context.userId);
    if (id) {
      const { error } = await context.supabase.from("coupons").update(campos).eq("id", id).eq("tenant_id", tenantId);
      if (error) throw new Error(error.message);
      return { id };
    }
    const { error } = await context.supabase.from("coupons").insert({ ...campos, tenant_id: tenantId });
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const apagarCupom = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ tenantId: uuid, id: uuid }).parse(d))
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    const { error } = await context.supabase
      .from("coupons")
      .delete()
      .eq("id", data.id)
      .eq("tenant_id", data.tenantId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

/* ------------------------------- Uploads -------------------------------- */

export const assinarUploadMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ tenantId: uuid, filename: z.string().min(1).max(200) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    const limpo = data.filename.replace(/[^\w.-]/g, "-").slice(-80);
    const path = `tenants/${data.tenantId}/uploads/${crypto.randomUUID()}-${limpo}`;

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: signed, error } = await supabaseAdmin.storage
      .from("tenant-media")
      .createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Não foi possível preparar o envio da imagem.");

    return { path, token: signed.token, publicPath: `/api/public/media/${path}` };
  });

export const registrarMedia = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    z.object({ tenantId: uuid, path: z.string().min(1), size_bytes: z.number().int().min(0).default(0) }).parse(d),
  )
  .handler(async ({ data, context }) => {
    await assertManage(context.supabase as unknown as Supa, data.tenantId, context.userId);
    if (!data.path.startsWith(`tenants/${data.tenantId}/`)) throw new Error("Caminho inválido.");
    await context.supabase.from("tenant_media").insert({
      tenant_id: data.tenantId,
      path: data.path,
      kind: "image",
      size_bytes: data.size_bytes,
      is_public: true,
    });
    return { ok: true };
  });
