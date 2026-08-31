import { createFileRoute } from "@tanstack/react-router";
import { proxyAsset } from "@/lib/cdn-proxy";

export const Route = createFileRoute("/cdn/shopify/com/$" as never)({
  server: {
    handlers: {
      GET: async ({ params, request }) =>
        proxyAsset("https://cdn.shopify.com", (params as { _splat?: string })._splat ?? "", request),
    },
  },
});
