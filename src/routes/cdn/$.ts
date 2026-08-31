import { createFileRoute } from "@tanstack/react-router";
import { proxyAsset } from "@/lib/cdn-proxy";

export const Route = createFileRoute("/cdn/$")({
  server: {
    handlers: {
      GET: async ({ params, request }) =>
        proxyAsset("https://www.karinapratas.com.br/cdn", params._splat ?? "", request),
    },
  },
});
