// Busca um asset no host original e devolve a resposta (usado pelas rotas
// catch-all que suprem os arquivos de CDN ausentes no espelho estático).
export async function proxyAsset(origin: string, splat: string, request: Request) {
  const url = new URL(request.url);
  const target = `${origin}/${splat}${url.search}`;
  try {
    const upstream = await fetch(target, {
      headers: { "user-agent": request.headers.get("user-agent") ?? "Mozilla/5.0" },
    });
    const headers = new Headers();
    const ct = upstream.headers.get("content-type");
    if (ct) headers.set("content-type", ct);
    headers.set("cache-control", "public, max-age=86400");
    return new Response(upstream.body, { status: upstream.status, headers });
  } catch {
    return new Response("upstream error", { status: 502 });
  }
}
