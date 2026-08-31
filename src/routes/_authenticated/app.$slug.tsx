import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { money } from "@/lib/store-ui";

export const Route = createFileRoute("/_authenticated/app/$slug")({
  head: ({ params }) => ({
    meta: [
      { title: `Painel da loja ${params.slug} — Lojora` },
      { name: "description", content: `Gerencie produtos, categorias, pedidos e identidade visual da loja ${params.slug}.` },
      { property: "og:title", content: `Painel da loja ${params.slug} — Lojora` },
      { property: "og:description", content: "Gerencie produtos, pedidos e identidade visual da sua loja." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: TenantAdmin,
});

type Tab = "produtos" | "categorias" | "pedidos" | "aparencia";

function TenantAdmin() {
  const { slug } = Route.useParams();
  const [tab, setTab] = useState<Tab>("produtos");

  const tenant = useQuery({
    queryKey: ["admin-tenant", slug],
    queryFn: async () => {
      const { data, error } = await supabase.from("tenants").select("id, name, slug, status").eq("slug", slug).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (tenant.isLoading) return <p className="p-12 text-sm text-muted-foreground">Carregando...</p>;
  if (!tenant.data)
    return (
      <div className="p-12 text-center text-sm text-muted-foreground">
        Loja não encontrada ou sem acesso.{" "}
        <Link to="/painel" className="underline">
          Voltar
        </Link>
      </div>
    );

  const tenantId = tenant.data.id;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Lojora</p>
          <h1 className="text-2xl font-semibold">{tenant.data.name}</h1>
        </div>
        <div className="flex gap-2">
          <Link to="/loja/$slug" params={{ slug }} className="rounded-md border border-border px-3 py-2 text-sm">
            Ver loja
          </Link>
          <Link to="/painel" className="rounded-md border border-border px-3 py-2 text-sm">
            Minhas lojas
          </Link>
        </div>
      </header>

      <nav className="mb-6 flex gap-2 border-b border-border">
        {(["produtos", "categorias", "pedidos", "aparencia"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 px-3 py-2 text-sm capitalize ${
              tab === t ? "border-primary font-semibold" : "border-transparent text-muted-foreground"
            }`}
          >
            {t}
          </button>
        ))}
      </nav>

      {tab === "produtos" ? <Products tenantId={tenantId} /> : null}
      {tab === "categorias" ? <Categories tenantId={tenantId} /> : null}
      {tab === "pedidos" ? <Orders tenantId={tenantId} /> : null}
      {tab === "aparencia" ? <Appearance tenantId={tenantId} /> : null}
    </div>
  );
}

function slugify(v: string) {
  return v
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function Products({ tenantId }: { tenantId: string }) {
  const qc = useQueryClient();
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const products = useQuery({
    queryKey: ["admin-products", tenantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("id, title, slug, price_cents, is_active, image_url")
        .eq("tenant_id", tenantId)
        .order("position");
      if (error) throw error;
      return data ?? [];
    },
  });

  const categories = useQuery({
    queryKey: ["admin-categories", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id, name").eq("tenant_id", tenantId).order("position");
      return data ?? [];
    },
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const cents = Math.round(Number(price.replace(",", ".")) * 100);
    const { error } = await supabase.from("products").insert({
      tenant_id: tenantId,
      title,
      slug: slugify(title),
      price_cents: Number.isFinite(cents) ? cents : 0,
      image_url: image || null,
      category_id: categoryId || null,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setTitle("");
    setPrice("");
    setImage("");
    await qc.invalidateQueries({ queryKey: ["admin-products", tenantId] });
  }

  async function toggle(id: string, active: boolean) {
    await supabase.from("products").update({ is_active: !active }).eq("id", id);
    await qc.invalidateQueries({ queryKey: ["admin-products", tenantId] });
  }

  async function remove(id: string) {
    await supabase.from("products").delete().eq("id", id);
    await qc.invalidateQueries({ queryKey: ["admin-products", tenantId] });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="grid gap-3 rounded-lg border border-border p-4 md:grid-cols-4">
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Nome do produto" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <input required value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Preço (ex.: 189,90)" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="URL da imagem" className="rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="rounded-md border border-input bg-background px-3 py-2 text-sm">
          <option value="">Sem categoria</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {error ? <p className="md:col-span-4 text-xs text-destructive">{error}</p> : null}
        <button className="md:col-span-4 justify-self-start rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
          Adicionar produto
        </button>
      </form>

      <div className="divide-y divide-border rounded-lg border border-border">
        {products.data?.map((p) => (
          <div key={p.id} className="flex items-center justify-between gap-3 p-4">
            <div>
              <p className="text-sm font-medium">{p.title}</p>
              <p className="text-xs text-muted-foreground">
                {money(p.price_cents)} · {p.is_active ? "ativo" : "oculto"}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => toggle(p.id, p.is_active)} className="rounded border border-border px-2 py-1 text-xs">
                {p.is_active ? "Ocultar" : "Publicar"}
              </button>
              <button onClick={() => remove(p.id)} className="rounded border border-border px-2 py-1 text-xs text-destructive">
                Excluir
              </button>
            </div>
          </div>
        ))}
        {products.data?.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Nenhum produto ainda.</p> : null}
      </div>
    </div>
  );
}

function Categories({ tenantId }: { tenantId: string }) {
  const qc = useQueryClient();
  const [name, setName] = useState("");

  const categories = useQuery({
    queryKey: ["admin-categories", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("categories").select("id, name, slug").eq("tenant_id", tenantId).order("position");
      return data ?? [];
    },
  });

  async function create(e: React.FormEvent) {
    e.preventDefault();
    await supabase.from("categories").insert({ tenant_id: tenantId, name, slug: slugify(name) });
    setName("");
    await qc.invalidateQueries({ queryKey: ["admin-categories", tenantId] });
  }

  async function remove(id: string) {
    await supabase.from("categories").delete().eq("id", id);
    await qc.invalidateQueries({ queryKey: ["admin-categories", tenantId] });
  }

  return (
    <div className="space-y-6">
      <form onSubmit={create} className="flex gap-3 rounded-lg border border-border p-4">
        <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Nova categoria" className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
        <button className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Adicionar</button>
      </form>
      <div className="divide-y divide-border rounded-lg border border-border">
        {categories.data?.map((c) => (
          <div key={c.id} className="flex items-center justify-between p-4">
            <span className="text-sm">{c.name}</span>
            <button onClick={() => remove(c.id)} className="rounded border border-border px-2 py-1 text-xs text-destructive">
              Excluir
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Orders({ tenantId }: { tenantId: string }) {
  const qc = useQueryClient();
  const orders = useQuery({
    queryKey: ["admin-orders", tenantId],
    queryFn: async () => {
      const { data } = await supabase
        .from("orders")
        .select("id, number, status, total_cents, contact_email, created_at")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  async function advance(id: string, status: string) {
    await supabase.from("orders").update({ status }).eq("id", id);
    await qc.invalidateQueries({ queryKey: ["admin-orders", tenantId] });
  }

  return (
    <div className="divide-y divide-border rounded-lg border border-border">
      {orders.data?.map((o) => (
        <div key={o.id} className="flex items-center justify-between gap-3 p-4">
          <div>
            <p className="text-sm font-medium">#{o.number}</p>
            <p className="text-xs text-muted-foreground">
              {o.contact_email} · {money(o.total_cents)} · {o.status}
            </p>
          </div>
          <select value={o.status} onChange={(e) => advance(o.id, e.target.value)} className="rounded-md border border-input bg-background px-2 py-1 text-xs">
            <option value="pending">pendente</option>
            <option value="paid">pago</option>
            <option value="shipped">enviado</option>
            <option value="cancelled">cancelado</option>
          </select>
        </div>
      ))}
      {orders.data?.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Nenhum pedido ainda.</p> : null}
    </div>
  );
}

function Appearance({ tenantId }: { tenantId: string }) {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);

  const settings = useQuery({
    queryKey: ["admin-settings", tenantId],
    queryFn: async () => {
      const { data } = await supabase.from("tenant_settings").select("theme").eq("tenant_id", tenantId).maybeSingle();
      return (data?.theme ?? {}) as Record<string, string>;
    },
  });

  const [form, setForm] = useState<Record<string, string> | null>(null);
  const theme = form ?? settings.data ?? {};

  function set(key: string, value: string) {
    setForm({ ...theme, [key]: value });
    setSaved(false);
  }

  async function save() {
    await supabase.from("tenant_settings").upsert({ tenant_id: tenantId, theme }, { onConflict: "tenant_id" });
    setSaved(true);
    await qc.invalidateQueries({ queryKey: ["admin-settings", tenantId] });
  }

  const fields: [string, string][] = [
    ["primary", "Cor principal"],
    ["primaryForeground", "Cor do texto em botões"],
    ["background", "Fundo"],
    ["foreground", "Texto"],
    ["accent", "Destaque"],
  ];

  return (
    <div className="max-w-md space-y-4 rounded-lg border border-border p-5">
      {fields.map(([key, label]) => (
        <label key={key} className="flex items-center justify-between gap-4 text-sm">
          {label}
          <input type="color" value={theme[key] ?? "#111111"} onChange={(e) => set(key, e.target.value)} className="h-9 w-16 rounded border border-border" />
        </label>
      ))}
      <label className="flex items-center justify-between gap-4 text-sm">
        Arredondamento
        <input value={theme["radius"] ?? "0.5rem"} onChange={(e) => set("radius", e.target.value)} className="w-28 rounded-md border border-input bg-background px-2 py-1 text-sm" />
      </label>
      <button onClick={save} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
        Salvar identidade visual
      </button>
      {saved ? <p className="text-xs text-muted-foreground">Salvo!</p> : null}
    </div>
  );
}
