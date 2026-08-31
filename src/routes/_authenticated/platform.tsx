import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/platform")({
  head: () => ({
    meta: [
      { title: "Painel da plataforma — Lojora" },
      { name: "description", content: "Administração da plataforma Lojora: lojas, planos e assinaturas." },
      { property: "og:title", content: "Painel da plataforma — Lojora" },
      { property: "og:description", content: "Administração da plataforma Lojora." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: PlatformPage,
});

function PlatformPage() {
  const qc = useQueryClient();

  const admin = useQuery({
    queryKey: ["is-platform-admin"],
    queryFn: async () => {
      const { data } = await supabase.rpc("is_platform_admin");
      return Boolean(data);
    },
  });

  const tenants = useQuery({
    queryKey: ["platform-tenants"],
    enabled: admin.data === true,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("tenants")
        .select("id, slug, name, status, created_at, plans(name)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as {
        id: string;
        slug: string;
        name: string;
        status: string;
        created_at: string;
        plans: { name: string } | null;
      }[];
    },
  });

  async function setStatus(id: string, status: "active" | "suspended") {
    await supabase.from("tenants").update({ status }).eq("id", id);
    await qc.invalidateQueries({ queryKey: ["platform-tenants"] });
  }

  async function claim() {
    await supabase.rpc("claim_platform_admin");
    await qc.invalidateQueries();
  }

  if (admin.isLoading) return <p className="p-12 text-sm text-muted-foreground">Carregando...</p>;

  if (!admin.data) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <h1 className="text-xl font-semibold">Acesso restrito</h1>
        <p className="mt-2 text-sm text-muted-foreground">Esta área é exclusiva da equipe da plataforma.</p>
        <button onClick={claim} className="mt-6 rounded-md border border-border px-4 py-2 text-sm">
          Tornar-me administrador (apenas se ainda não houver nenhum)
        </button>
        <div className="mt-4">
          <Link to="/painel" className="text-xs underline">
            Voltar às minhas lojas
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Lojora</p>
          <h1 className="text-2xl font-semibold">Plataforma</h1>
        </div>
        <Link to="/painel" className="rounded-md border border-border px-3 py-2 text-sm">
          Minhas lojas
        </Link>
      </header>

      <div className="overflow-hidden rounded-lg border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/50 text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Loja</th>
              <th className="px-4 py-3">Plano</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {tenants.data?.map((t) => (
              <tr key={t.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <div className="font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">/{t.slug}</div>
                </td>
                <td className="px-4 py-3">{t.plans?.name ?? "—"}</td>
                <td className="px-4 py-3">{t.status}</td>
                <td className="px-4 py-3 text-right">
                  <Link to="/loja/$slug" params={{ slug: t.slug }} className="mr-3 text-xs underline">
                    ver
                  </Link>
                  <button
                    onClick={() => setStatus(t.id, t.status === "active" ? "suspended" : "active")}
                    className="rounded border border-border px-2 py-1 text-xs"
                  >
                    {t.status === "active" ? "Suspender" : "Reativar"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
