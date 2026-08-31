import { createFileRoute } from "@tanstack/react-router";

const BUCKET = "tenant-media";

export const Route = createFileRoute("/api/public/media/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = decodeURIComponent((params as { _splat?: string })._splat ?? "");
        // Só arquivos de tenants; bloqueia traversal.
        if (!path.startsWith("tenants/") || path.includes("..")) {
          return new Response("Not found", { status: 404 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.storage.from(BUCKET).download(path);
        if (error || !data) return new Response("Not found", { status: 404 });
        const type = data.type || (path.endsWith(".webp") ? "image/webp" : "application/octet-stream");
        return new Response(await data.arrayBuffer(), {
          headers: {
            "Content-Type": type,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      },
    },
  },
});
