// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      // O espelho estático em public/ não inclui os assets de CDN; faz proxy
      // desses prefixos para os hosts originais durante o preview.
      proxy: {
        "/cdn": {
          target: "https://www.karinapratas.com.br",
          changeOrigin: true,
          secure: true,
        },
        "/cdn.shopify.com": {
          target: "https://cdn.shopify.com",
          changeOrigin: true,
          secure: true,
          rewrite: (p: string) => p.replace(/^\/cdn\.shopify\.com/, ""),
        },
        "/code.jquery.com": {
          target: "https://code.jquery.com",
          changeOrigin: true,
          secure: true,
          rewrite: (p: string) => p.replace(/^\/code\.jquery\.com/, ""),
        },
        "/cdnjs.cloudflare.com": {
          target: "https://cdnjs.cloudflare.com",
          changeOrigin: true,
          secure: true,
          rewrite: (p: string) => p.replace(/^\/cdnjs\.cloudflare\.com/, ""),
        },
      },
    },
  },
});
