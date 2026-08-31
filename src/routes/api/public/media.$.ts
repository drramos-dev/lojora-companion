import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        const partes = path.split("/");
        // Formato obrigatório: tenants/<tenant_id>/<arquivo...>
        if (!path || path.includes("..") || partes[0] !== "tenants" || partes.length < 3) {
          return new Response("Not found", { status: 404 });
        }
        const tenantId = partes[1] ?? "";
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(tenantId)) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Só serve objetos registrados como públicos e pertencentes ao tenant do caminho.
        const { data: registro } = await supabaseAdmin
          .from("tenant_media")
          .select("id")
          .eq("path", path)
          .eq("tenant_id", tenantId)
          .eq("is_public", true)
          .maybeSingle();
        if (!registro) return new Response("Not found", { status: 404 });

        // Só serve mídia de tenants ativos.
        const { data: tenant } = await supabaseAdmin
          .from("tenants")
          .select("id")
          .eq("id", tenantId)
          .eq("status", "active")
          .maybeSingle();
        if (!tenant) return new Response("Not found", { status: 404 });

        const { data, error } = await supabaseAdmin.storage
          .from("tenant-media")
          .createSignedUrl(path, 60 * 60);
        if (error || !data) return new Response("Not found", { status: 404 });

        const upstream = await fetch(data.signedUrl);
        if (!upstream.ok) return new Response("Not found", { status: 404 });

        return new Response(upstream.body, {
          headers: {
            "content-type": upstream.headers.get("content-type") ?? "application/octet-stream",
            "cache-control": "public, max-age=300",
          },
        });
      },
    },
  },
});
