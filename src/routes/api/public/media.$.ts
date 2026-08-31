import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = (params as { _splat?: string })._splat ?? "";
        if (!path || path.includes("..") || !path.startsWith("tenants/")) {
          return new Response("Not found", { status: 404 });
        }

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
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
