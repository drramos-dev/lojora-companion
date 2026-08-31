import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/painel")({
  head: () => ({
    meta: [
      { title: "Minhas lojas — Lojora" },
      { name: "description", content: "Gerencie todas as suas lojas criadas na plataforma Lojora." },
      { property: "og:title", content: "Minhas lojas — Lojora" },
      { property: "og:description", content: "Gerencie todas as suas lojas na Lojora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PainelPage,
});

function PainelPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const stores = useQuery({
    queryKey: ["my-tenants"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenant_members")
        .select("role, tenants(id, slug, name, status)")
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as { role: string; tenants: { id: string; slug: string; name: string; status: string } }[];
    },
  });

  const isAdmin = useQuery({
    queryKey: ["is-platform-admin"],
    queryFn: async () => {
      const { data } = await supabase.rpc("is_platform_admin");
      return Boolean(data);
    },
  });

  async function createStore(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.rpc("create_tenant_with_owner", {
      _name: name,
      _slug: slug || name.toLowerCase().replace(/\s+/g, "-"),
      _plan_code: "starter",
    });
    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }
    setName("");
    setSlug("");
    void data;
    await qc.invalidateQueries({ queryKey: ["my-tenants"] });
  }

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <header className="mb-10 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Lojora</p>
          <h1 className="text-2xl font-semibold">Minhas lojas</h1>
        </div>
        <div className="flex gap-2">
          {isAdmin.data ? (
            <Link to="/platform" className="rounded-md border border-border px-3 py-2 text-sm">
              Plataforma
            </Link>
          ) : null}
          <button onClick={signOut} className="rounded-md border border-border px-3 py-2 text-sm">
            Sair
          </button>
        </div>
      </header>

      <section className="grid gap-3">
        {stores.isLoading ? <p className="text-sm text-muted-foreground">Carregando...</p> : null}
        {stores.data?.map((m) => (
          <div key={m.tenants.id} className="flex items-center justify-between rounded-lg border border-border p-4">
            <div>
              <p className="font-medium">{m.tenants.name}</p>
              <p className="text-xs text-muted-foreground">
                /{m.tenants.slug} · {m.role} · {m.tenants.status}
              </p>
            </div>
            <div className="flex gap-2">
              <Link to="/loja/$slug" params={{ slug: m.tenants.slug }} className="rounded-md border border-border px-3 py-2 text-sm">
                Ver loja
              </Link>
              <Link to="/app/$slug" params={{ slug: m.tenants.slug }} className="rounded-md bg-primary px-3 py-2 text-sm text-primary-foreground">
                Gerenciar
              </Link>
            </div>
          </div>
        ))}
        {stores.data && stores.data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Você ainda não tem lojas. Crie a primeira abaixo.</p>
        ) : null}
      </section>

      <form onSubmit={createStore} className="mt-10 space-y-3 rounded-lg border border-border p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide">Criar nova loja</h2>
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome da loja"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          placeholder="identificador (ex.: minha-loja)"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
        <button disabled={busy} className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
          {busy ? "Criando..." : "Criar loja"}
        </button>
      </form>
    </div>
  );
}
