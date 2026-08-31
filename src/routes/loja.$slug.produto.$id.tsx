import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/loja/$slug/produto/$id")({
  server: {
    handlers: {
      GET: async ({ request, params }) => {
        const { carregarLojaPublica } = await import("@/lib/loja.functions");
        const { renderProdutoHtml } = await import("@/lib/tenant-html");

        const loja = await carregarLojaPublica(params.slug);
        const produto = loja?.produtos.find(
          (item) => item.id === params.id || item.slug === params.id,
        );
        if (!loja || !produto) {
          return new Response("Produto não encontrado", {
            status: 404,
            headers: { "content-type": "text/plain; charset=utf-8" },
          });
        }

        const origin = new URL(request.url).origin;
        const templateResponse = await fetch(
          `${origin}/products/alianca-reta-chanfrada-anatomica-2mm-prata-950.html`,
        );
        if (!templateResponse.ok) {
          return new Response("Modelo de produto indisponível", { status: 503 });
        }
        const template = await templateResponse.text();

        return new Response(renderProdutoHtml(template, loja, produto), {
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "no-store",
            "x-lojora-template": "global-product-v1",
          },
        });
      },
    },
  },
});