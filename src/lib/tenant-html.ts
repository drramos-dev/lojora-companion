import type { LojaPublica } from "./loja.functions";

export function assetUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (/^https?:\/\//i.test(value) || value.startsWith("//") || value.startsWith("/")) return value;
  return `/api/public/img/${value.split("/").map(encodeURIComponent).join("/")}`;
}


/** Converte caminhos de mídia guardados no JSON das seções em URLs servíveis. */
function resolverMidia(value: unknown): unknown {
  if (typeof value === "string") {
    return /\.(png|jpe?g|webp|gif|avif|svg|mp4|webm|mov)(\?|$)/i.test(value) || value.startsWith("tenants/")
      ? assetUrl(value)
      : value;
  }
  if (Array.isArray(value)) return value.map(resolverMidia);
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) out[k] = resolverMidia(v);
    return out;
  }
  return value;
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
    avisoCarrinho: loja.aviso_carrinho,
    iconeCarrinho: assetUrl(loja.icone_carrinho),
    heroTitulo: loja.hero_titulo,
    heroSubtitulo: loja.hero_subtitulo,
    heroImagem: assetUrl(loja.hero_imagem),
    rodape: loja.rodape_texto,
    tema: loja.tema,
    contato: loja.contato,
    redes: loja.social,
    menus: loja.menus,
    rodapeConfig: loja.rodape,
    secoes: loja.secoes.map((s) => ({ ...s, data: resolverMidia(s.data) })),
    categorias: loja.categorias.map((c) => ({
      id: c.id,
      slug: c.slug,
      nome: c.nome,
      imagem: assetUrl(c.imagem),
    })),
    colecoes: loja.colecoes.map((c) => ({
      id: c.id,
      slug: c.slug,
      nome: c.nome,
      imagem: assetUrl(c.imagem),
    })),
    produtos: loja.produtos.map((p) => ({
      id: p.id,
      slug: p.slug,
      titulo: p.titulo,
      descricao: p.descricao,
      preco: p.preco_centavos,
      precoAntigo: p.preco_antigo_centavos,
      imagem: assetUrl(p.imagem_url),
      imagens: p.imagens.map((i) => ({ url: assetUrl(i.url), alt: i.alt })),
      variantes: p.variantes,
      categoriaId: p.categoria_id,
      colecaoId: p.colecao_id,
      destaque: p.destaque,
      estoque: p.estoque,
      controlarEstoque: p.controlar_estoque,
      esgotado: p.controlar_estoque && (p.estoque ?? 0) <= 0,
    })),
    banners: loja.banners.map((b) => ({ imagem: assetUrl(b.imagem_url), link: b.link })),
  };


  // Toda loja, existente ou futura, parte exclusivamente do mesmo template global.
  let html = prepararTemplateGlobal(template);

  const announcementGuard = `<style id="lojora-announcement-guard">
#shopify-section-header .header__logo{margin:0!important;line-height:0!important;max-height:72px!important;overflow:visible!important;flex:0 0 auto!important}
#shopify-section-header .header__logo-link{display:flex!important;align-items:center!important;justify-content:center!important;max-height:72px!important;overflow:visible!important;flex:0 0 auto!important}
#shopify-section-header .header__logo-image{display:block!important;width:auto!important;height:auto!important;max-width:200px!important;max-height:72px!important;object-fit:contain!important}
@media screen and (min-width:741px){#shopify-section-header .header__logo,#shopify-section-header .header__logo-link{max-height:72px!important}#shopify-section-header .header__logo-image{max-width:200px!important;max-height:72px!important}}
@media screen and (max-width:740px){#shopify-section-header .header__logo,#shopify-section-header .header__logo-link{max-height:72px!important}#shopify-section-header .header__logo-image{max-width:180px!important;max-height:72px!important}}
#shopify-section-announcement-bar,#shopify-section-announcement-bar section,#shopify-section-announcement-bar .announcement-bar{height:48px!important;min-height:48px!important;max-height:48px!important;overflow:hidden!important}
#shopify-section-announcement-bar .announcement-bar{display:flex!important;align-items:center!important;padding:0 20px!important}
#shopify-section-announcement-bar .announcement-bar__list{width:100%!important;max-width:100%!important;height:48px!important;padding:0!important;display:grid!important;align-items:center!important;overflow:hidden!important}
#shopify-section-announcement-bar announcement-bar-item{grid-area:1/1!important;width:100%!important;min-width:0!important;max-width:100%!important;padding:0!important;overflow:hidden!important}
#shopify-section-announcement-bar .announcement-bar__message,#shopify-section-announcement-bar .announcement-bar__message p{display:block!important;width:100%!important;max-width:100%!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:14px!important;line-height:48px!important;letter-spacing:.02em!important;padding:0!important;margin:0!important;text-align:center!important}
@media screen and (max-width:740px){#shopify-section-announcement-bar,#shopify-section-announcement-bar section,#shopify-section-announcement-bar .announcement-bar,#shopify-section-announcement-bar .announcement-bar__list{height:40px!important;min-height:40px!important;max-height:40px!important}#shopify-section-announcement-bar .announcement-bar__message,#shopify-section-announcement-bar .announcement-bar__message p{font-size:12px!important;line-height:40px!important}}
</style>`;

  // 0. Substitui, ainda no servidor, qualquer logo do template espelhado pela logo
  // da loja (ou um pixel transparente). Sem isso a logo antiga aparece por um
  // instante a cada recarregamento, antes do runtime rodar.
  const PIXEL =
    "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
  const BAG_ICON = dados.iconeCarrinho ??
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M6 7h12l1 14H5L6 7Z"/><path d="M9 7a3 3 0 0 1 6 0"/></svg>',
    );
  const logoServidor = dados.logo || PIXEL;

  html = html
    .replace(/(?:\/)?cdn\/shop\/t\/106\/assets\/logo-icon-cart[^"'\s)]*/gi, BAG_ICON)
    // Ícone central da sacola no menu fixo mobile (sacola5.jpg / sacola50fe9.jpg).
    .replace(/(?:\/)?cdn\/shop\/t\/106\/assets\/sacola[^"'\s)]*/gi, BAG_ICON)
    // Remove as quatro fotos editoriais do espelho antes da primeira pintura;
    // o runtime mantém a mesma troca caso o tema recrie algum card depois.
    .replace(/(?:\/)?cdn\/shop\/files\/ChatGPT_Image_20_de_mai\._de_2026_16_10_35e0ef\.png[^"'\s)]*/gi, "/banners/editorial-1.jpg")
    .replace(/(?:\/)?cdn\/shop\/files\/MODELO_SITE_-_2026-02-14T150904\.690d10a\.png[^"'\s)]*/gi, "/banners/editorial-2.jpg")
    .replace(/(?:\/)?cdn\/shop\/files\/MODELO_SITE_63_fe0b78e3-663c-474d-8fa2-5abba281b9fdb031\.png[^"'\s)]*/gi, "/banners/editorial-3.jpg")
    .replace(/(?:\/)?cdn\/shop\/files\/ChatGPT_Image_14_de_ago\._de_2026_10_19_362709\.png[^"'\s)]*/gi, "/banners/editorial-4.jpg")
    .replace(
      /(?:\/)?cdn\/shop\/(?:files|t\/106\/assets)\/(?:Logotipo[^"'\s)]*|logo-karina[^"'\s)]*|logo-menu[^"'\s)]*)/gi,
      logoServidor,
    )
    .replace(/\\\/cdn\\\/shop\\\/(?:files|t\\\/106\\\/assets)\\\/Logotipo[^"'\s)]*/gi, logoServidor.replace(/\//g, "\\/"));

  // 1. Marca o HTML como render de tenant (o guard do template estático usa isto).
  html = html.replace(/<html(\s[^>]*)?>/i, (m) =>
    m.replace(/<html/i, `<html data-lojora-tenant="${escapeHtml(loja.slug)}"`),
  );


  // 1. Todos os caminhos relativos do espelho precisam resolver a partir da raiz.
  html = html.replace(
    /<head(\s[^>]*)?>/i,
    (m) => `${m}\n<base href="/">\n<meta name="lojora-template" content="global-index-v1">\n${announcementGuard}`,
  );

  // 2. Título da página. A marca visível é substituída pelo runtime no DOM;
  // nunca alteramos o HTML inteiro, pois nomes também aparecem em JavaScript.
  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(loja.nome)}</title>`);

  // 3. Dados + runtime de personalização
  const inject = `<script>window.__LOJA__=${JSON.stringify(dados).replace(/</g, "\\u003c")};</script>
 <script src="/tenant-runtime.js?v=logo-mobile-v29" defer></script>`;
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
