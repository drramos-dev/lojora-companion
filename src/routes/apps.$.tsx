import { createFileRoute, Navigate } from "@tanstack/react-router";

/**
 * O template espelhado ainda referencia rotas de apps do Shopify
 * (ex.: /apps/wishlist). Elas não existem na Lojora: redirecionamos
 * para a home em vez de devolver 500.
 */
export const Route = createFileRoute("/apps/$")({
  server: {
    handlers: {
      GET: ({ request }) => Response.redirect(new URL("/", request.url), 302),
    },
  },
  component: () => <Navigate to="/" replace />,
});
