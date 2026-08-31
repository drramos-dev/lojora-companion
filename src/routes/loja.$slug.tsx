import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/loja/$slug")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { carregarLojaPublica } = await import("@/lib/loja.functions");
        const { renderLojaHtml } = await import("@/lib/tenant-html");

        const loja = await carregarLojaPublica(params.slug);
        if (!loja) {
          return new Response(
            `<!doctype html><meta charset="utf-8"><title>Loja não encontrada</title><body style="font-family:system-ui;padding:60px;text-align:center"><h1>Loja não encontrada</h1><p><a href="/">Voltar</a></p></body>`,
            { status: 404, headers: { "content-type": "text/html; charset=utf-8" } },
          );
        }

        const origin = new URL(request.url).origin;
        const templateResponse = await fetch(`${origin}/index.html`);
        if (!templateResponse.ok) {
          return new Response("Modelo global indisponível", { status: 503 });
        }
        const template = await templateResponse.text();

        return new Response(renderLojaHtml(template, loja), {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "x-lojora-template": "global-index-v1",
          },
        });
      },
    },
  },
});
