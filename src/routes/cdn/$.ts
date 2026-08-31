import { createFileRoute } from "@tanstack/react-router";
import { proxyAsset } from "@/lib/cdn-proxy";

export const Route = createFileRoute("/cdn/$" as never)({
  server: {
    handlers: {
      GET: async ({ params, request }: { params: { _splat?: string }; request: Request }) =>
        proxyAsset("https://www.karinapratas.com.br/cdn", params._splat ?? "", request),
    },
  },
});
