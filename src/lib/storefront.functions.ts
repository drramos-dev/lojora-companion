import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

function publicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const url = process.env["SUPABASE_URL"]!;
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
}

export const getStorefront = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: tenant } = await sb
      .from("tenants")
      .select("id, slug, name, description, logo_url, favicon_url, status")
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (!tenant) return null;

    const [settings, sections, categories, collections, products] = await Promise.all([
      sb.from("tenant_settings").select("theme, contact, social, menus, footer").eq("tenant_id", tenant.id).maybeSingle(),
      sb.from("tenant_sections").select("id, kind, position, data").eq("tenant_id", tenant.id).order("position"),
      sb.from("categories").select("id, slug, name, image_url").eq("tenant_id", tenant.id).order("position"),
      sb.from("collections").select("id, slug, name").eq("tenant_id", tenant.id).order("position"),
      sb
        .from("products")
        .select("id, slug, title, price_cents, compare_at_cents, image_url, is_featured, category_id, collection_id, created_at")
        .eq("tenant_id", tenant.id)
        .order("position")
        .limit(60),
    ]);

    return {
      tenant,
      settings: settings.data ?? null,
      sections: sections.data ?? [],
      categories: categories.data ?? [],
      collections: collections.data ?? [],
      products: products.data ?? [],
    };
  });

export const getProduct = createServerFn({ method: "GET" })
  .inputValidator((d: { slug: string; product: string }) => d)
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: tenant } = await sb
      .from("tenants")
      .select("id, slug, name, logo_url")
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (!tenant) return null;
    const { data: product } = await sb
      .from("products")
      .select("id, slug, title, description, price_cents, compare_at_cents, image_url, category_id")
      .eq("tenant_id", tenant.id)
      .eq("slug", data.product)
      .maybeSingle();
    if (!product) return null;
    const [images, related, settings] = await Promise.all([
      sb.from("product_images").select("url, alt").eq("product_id", product.id).order("position"),
      sb
        .from("products")
        .select("id, slug, title, price_cents, compare_at_cents, image_url")
        .eq("tenant_id", tenant.id)
        .neq("id", product.id)
        .limit(4),
      sb.from("tenant_settings").select("theme, contact, social, menus, footer").eq("tenant_id", tenant.id).maybeSingle(),
    ]);
    return {
      tenant,
      product,
      images: images.data ?? [],
      related: related.data ?? [],
      settings: settings.data ?? null,
    };
  });

export const resolveHost = createServerFn({ method: "GET" })
  .inputValidator((d: { host: string }) => d)
  .handler(async ({ data }) => {
    const sb = publicClient();
    const host = data.host.toLowerCase().replace(/:\d+$/, "");
    const { data: domain } = await sb
      .from("tenant_domains")
      .select("tenant_id, tenants(slug)")
      .eq("domain", host)
      .eq("verified", true)
      .maybeSingle();
    const rec = domain as unknown as { tenants?: { slug: string } } | null;
    return rec?.tenants?.slug ?? null;
  });

export const placeOrder = createServerFn({ method: "POST" })
  .inputValidator((d: {
    slug: string;
    email: string;
    name: string;
    items: { productId: string; quantity: number }[];
  }) => {
    if (!d.slug || !d.email || !Array.isArray(d.items) || d.items.length === 0) {
      throw new Error("Dados do pedido inválidos");
    }
    return d;
  })
  .handler(async ({ data }) => {
    const sb = publicClient();
    const { data: tenant } = await sb
      .from("tenants")
      .select("id")
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (!tenant) throw new Error("Loja não encontrada");

    const ids = data.items.map((i) => i.productId);
    const { data: products } = await sb
      .from("products")
      .select("id, title, price_cents")
      .eq("tenant_id", tenant.id)
      .in("id", ids);
    if (!products || products.length === 0) throw new Error("Produtos indisponíveis");

    const lines = data.items
      .map((i) => {
        const p = products.find((x) => x.id === i.productId);
        if (!p) return null;
        const qty = Math.max(1, Math.min(50, Math.floor(i.quantity)));
        return { product_id: p.id, title: p.title, quantity: qty, unit_price_cents: p.price_cents };
      })
      .filter(Boolean) as { product_id: string; title: string; quantity: number; unit_price_cents: number }[];
    const total = lines.reduce((s, l) => s + l.quantity * l.unit_price_cents, 0);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const number = `LJ${Date.now().toString().slice(-8)}`;
    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .insert({
        tenant_id: tenant.id,
        number,
        status: "pending",
        total_cents: total,
        contact_email: data.email,
        shipping: { name: data.name },
      })
      .select("id, number, total_cents")
      .single();
    if (error) throw new Error(error.message);

    await supabaseAdmin
      .from("order_items")
      .insert(lines.map((l) => ({ ...l, tenant_id: tenant.id, order_id: order.id })));

    return { number: order.number, total_cents: order.total_cents };
  });
