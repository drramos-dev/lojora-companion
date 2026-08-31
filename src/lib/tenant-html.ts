import type { LojaPublica } from "./loja.functions";

export function assetUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith("//")) return value;
  return `/api/public/img/${value.split("/").map(encodeURIComponent).join("/")}`;
}

function escapeHtml(v: string) {
  return v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function prepararTemplateGlobal(template: string): string {
  return template
    .replace(
      /<div id="shopify-section-barra-topo-vision"[\s\S]*?(?=<div id="shopify-section-announcement-bar")/i,
      "",
    )
    .replaceAll("new URL(window.html)", "new URL(window.location.href)");
}

/**
 * Pega o layout espelhado (public/index.html) e injeta os dados da loja.
 * A personalização visual acontece no navegador via /tenant-runtime.js.
 */
export function renderLojaHtml(template: string, loja: LojaPublica): string {
  const dados = {
    slug: loja.slug,
    nome: loja.nome,
    logo: assetUrl(loja.logo_url),
    cor: loja.cor_principal,
    whatsapp: (loja.whatsapp ?? "").replace(/\D/g, ""),
    instagram: loja.instagram,
    facebook: loja.facebook,
    anuncio: loja.anuncio_topo,
    heroTitulo: loja.hero_titulo,
    heroSubtitulo: loja.hero_subtitulo,
    rodape: loja.rodape_texto,
    produtos: loja.produtos.map((p) => ({
      id: p.id,
      titulo: p.titulo,
      descricao: p.descricao,
      preco: p.preco_centavos,
      precoAntigo: p.preco_antigo_centavos,
      imagem: assetUrl(p.imagem_url),
      estoque: p.estoque,
      controlarEstoque: p.controlar_estoque,
      esgotado: p.controlar_estoque && (p.estoque ?? 0) <= 0,
    })),
    banners: loja.banners.map((b) => ({ imagem: assetUrl(b.imagem_url), link: b.link })),
  };

  // Toda loja, existente ou futura, parte exclusivamente do mesmo template global.
  let html = prepararTemplateGlobal(template);

  // 1. Todos os caminhos relativos do espelho precisam resolver a partir da raiz.
  html = html.replace(
    /<head(\s[^>]*)?>/i,
    (m) => `${m}\n<base href="/">\n<meta name="lojora-template" content="global-index-v1">`,
  );

  // 2. Marca textual
  html = html.split("Karina Pratas").join(escapeHtml(loja.nome));

  // 3. Título da página
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(loja.nome)}</title>`);

  // 4. Dados + runtime de personalização
  const inject = `<script>window.__LOJA__=${JSON.stringify(dados).replace(/</g, "\\u003c")};</script>
<script src="/tenant-runtime.js" defer></script>`;
  html = html.includes("</body>")
    ? html.replace("</body>", `${inject}\n</body>`)
    : html + inject;

  return html;
}

export function renderProdutoHtml(template: string, loja: LojaPublica, produto: LojaPublica["produtos"][number]): string {
  const html = renderLojaHtml(template, loja);
  const produtoPublico = {
    id: produto.id,
    titulo: produto.titulo,
    descricao: produto.descricao,
    preco: produto.preco_centavos,
    precoAntigo: produto.preco_antigo_centavos,
    imagem: assetUrl(produto.imagem_url),
    estoque: produto.estoque,
    controlarEstoque: produto.controlar_estoque,
    esgotado: produto.controlar_estoque && (produto.estoque ?? 0) <= 0,
  };

  return html.replace(
    /<script>window\.__LOJA__=([\s\S]*?);<\/script>/,
    (match) => match.replace(";</script>", `;window.__LOJA__.produto=${JSON.stringify(produtoPublico).replace(/</g, "\\u003c")};</script>`),
  );
}
