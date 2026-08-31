/*
 * Personalização mínima do layout de referência (/index.html).
 * REGRA: nada é removido, nada é recriado. Só trocamos textos, imagens e links.
 */
(function () {
  var L = window.__LOJA__;
  if (!L) return;

  function brl(cents) {
    return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
  }
  function waLink(texto) {
    if (!L.whatsapp) return null;
    return "https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent(texto || "Olá! Vim pela loja " + L.nome);
  }
  function each(root, sel, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(sel), fn);
  }

  function substituirMarcaNoRodape() {
    var footer = document.querySelector("footer.footer");
    if (!footer) return;

    var walker = document.createTreeWalker(footer, NodeFilter.SHOW_TEXT);
    var nodes = [];
    var node;
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (textNode) {
      var parent = textNode.parentElement;
      if (!parent || parent.closest("script, style")) return;
      if (/karinapratas/i.test(textNode.nodeValue || "") && /@/.test(textNode.nodeValue || "")) {
        var contactLine = parent.closest("p");
        if (contactLine) contactLine.remove();
        return;
      }
      textNode.nodeValue = textNode.nodeValue
        .replace(/Karina Pratas/gi, L.nome)
        .replace(/Karina/gi, L.nome);
    });

    each(footer, "img", function (img) {
      if (/karina|logotipo/i.test((img.src || "") + " " + (img.alt || ""))) {
        if (L.logo) {
          img.removeAttribute("srcset");
          img.src = L.logo;
        }
        img.alt = L.nome;
      }
    });
  }

  function aplicarMarca() {
    var layout = document.createElement("style");
    layout.textContent =
      "#shopify-section-announcement-bar,#shopify-section-announcement-bar section," +
      "#shopify-section-announcement-bar .announcement-bar{" +
      "height:38px!important;min-height:38px!important;max-height:38px!important;overflow:hidden!important}" +
      "#shopify-section-announcement-bar .announcement-bar{" +
      "display:flex!important;align-items:center!important;padding:0 20px!important}" +
      "#shopify-section-announcement-bar .announcement-bar__list{" +
      "width:100%!important;max-width:100%!important;height:38px!important;padding:0!important;" +
      "display:grid!important;align-items:center!important;overflow:hidden!important}" +
      "#shopify-section-announcement-bar announcement-bar-item{" +
      "grid-area:1/1!important;width:100%!important;min-width:0!important;max-width:100%!important}" +
      "#shopify-section-announcement-bar .announcement-bar__message," +
      "#shopify-section-announcement-bar .announcement-bar__message p{" +
      "display:block!important;width:100%!important;max-width:100%!important;" +
      "white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;" +
      "font-size:12px!important;line-height:20px!important;letter-spacing:0!important;" +
      "padding:0!important;margin:0!important;text-align:center!important}" +
      "#shopify-section-announcement-bar .announcement-bar__item{" +
      "min-width:0!important;overflow:hidden!important;padding:0!important}" +
      "@media screen and (max-width:400px){" +
      "#shopify-section-announcement-bar .announcement-bar__message," +
      "#shopify-section-announcement-bar .announcement-bar__message p{font-size:10px!important}}" +
      "#shopify-section-header .header__logo-image{" +
      "display:block!important;width:125px!important;height:69.859375px!important;" +
      "max-width:125px!important;object-fit:contain!important}" +
      "@media screen and (min-width:741px){#shopify-section-header .header__logo-image{" +
      "width:180px!important;max-width:180px!important;height:79.2px!important}}";
    document.head.appendChild(layout);

    if (L.cor) {
      var s = document.createElement("style");
      s.textContent =
        ":root{--primary-button-background:" + L.cor + ";--accent:" + L.cor + ";}";
      document.head.appendChild(s);
    }

    if (L.logo) {
      each(document, ".header__logo-image, .header__logo img, .footer__logo img, .footer-logo img", function (img) {
        img.removeAttribute("srcset");
        img.src = L.logo;
        img.alt = L.nome;
      });
    }

    if (L.anuncio) {
      each(document, ".announcement-bar__item", function (el) {
        var mensagem = el.querySelector(".announcement-bar__message p");
        if (mensagem) mensagem.textContent = L.anuncio;
      });
    }

    if (L.heroTitulo) {
      var t = document.querySelector(".hero__title, .section-header__title");
      if (t) t.textContent = L.heroTitulo;
    }
    if (L.heroSubtitulo) {
      var st = document.querySelector(".hero__subheading, .hero__text, .section-header__description");
      if (st) st.textContent = L.heroSubtitulo;
    }
    if (L.rodape) {
      var f = document.querySelector(".footer__copyright, .footer .copyright");
      if (f) f.textContent = L.rodape;
    }

    substituirMarcaNoRodape();

    if (L.instagram) each(document, 'a[href*="instagram.com"]', function (a) { a.href = L.instagram; });
    if (L.facebook) each(document, 'a[href*="facebook.com"]', function (a) { a.href = L.facebook; });
  }

  function aplicarBanners() {
    if (!L.banners || !L.banners.length) return;
    var i = 0;
    each(document, ".banner-block img, .slideshow img, .image-banner img", function (img) {
      var b = L.banners[i++ % L.banners.length];
      if (!b || !b.imagem) return;
      img.removeAttribute("srcset");
      img.src = b.imagem;
    });
  }

  function produtoLink(p) {
    return "/loja/" + encodeURIComponent(L.slug) + "/produto/" + encodeURIComponent(p.id);
  }

  function preencherCard(card, p) {
    each(card, ".product-item__primary-image, .product-item__secondary-image, .product-item img", function (img) {
      if (!p.imagem) return;
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.src = p.imagem;
      img.alt = p.titulo;
    });

    var link = produtoLink(p);

    each(card, ".product-item-meta__title", function (a) {
      a.textContent = p.titulo;
      a.setAttribute("href", link);
       a.removeAttribute("target");
    });

    var precoAtual = card.querySelector(".price--highlight, .price");
    if (precoAtual) precoAtual.textContent = brl(p.preco);
    var precoAntigo = card.querySelector(".price--compare");
    if (precoAntigo) precoAntigo.textContent = p.precoAntigo ? brl(p.precoAntigo) : "";

    var parcela = card.querySelector(".product-item__installment");
    if (parcela) parcela.innerHTML = "Ou 10x de <b>" + brl(Math.round(p.preco / 10)) + "</b> sem juros";

    each(card, "a[href]", function (a) {
      if (a.classList.contains("product-item-meta__title")) return;
      a.setAttribute("href", link);
      a.removeAttribute("target");
    });

    each(card, "form", function (f) {
      f.addEventListener("submit", function (e) {
        e.preventDefault();
        e.stopPropagation();
        Carrinho.adicionar(p, 1);
      });
    });

    each(card, "button", function (b) {
      b.addEventListener(
        "click",
        function (e) {
          e.preventDefault();
          e.stopPropagation();
          if (p.esgotado) return;
          Carrinho.adicionar(p, 1);
        },
        true,
      );
    });
  }


  function aplicarProdutos() {
    if (!L.produtos || !L.produtos.length) return;

    each(document, ".product-list", function (lista) {
      var cards = lista.querySelectorAll("product-item");
      if (!cards.length) return;

      Array.prototype.forEach.call(cards, function (card, i) {
        var p = L.produtos[i % L.produtos.length];
        preencherCard(card, p);
      });
    });
  }

  function aplicarPaginaProduto() {
    var p = L.produto;
    if (!p) return;

    document.title = p.titulo + " — " + L.nome;
    each(document, ".product-meta__title, .product-title-variations", function (el) {
      el.textContent = p.titulo;
    });
    each(document, ".product-meta__price-list-container .price, product-sticky-form .price", function (el) {
      el.textContent = brl(p.preco);
    });
    each(document, ".karina-gallery img, .product-sticky-form__image", function (img) {
      if (!p.imagem) return;
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.src = p.imagem;
      img.alt = p.titulo;
    });

    var compra = waLink("Olá! Quero comprar: " + p.titulo);
    each(document, ".product-form__add-button", function (button) {
      button.type = "button";
      button.disabled = !!p.esgotado;
      var label = button.querySelector(".loader-button__text") || button;
      label.textContent = p.esgotado ? "ESGOTADO" : "COMPRAR";
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        if (compra && !p.esgotado) window.open(compra, "_blank", "noopener");
      }, true);
    });
    each(document, "form[action*=\"cart/add\"]", function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (compra && !p.esgotado) window.open(compra, "_blank", "noopener");
      }, true);
    });
  }

  function botaoWhatsapp() {
    var l = waLink(null);
    if (!l) return;
    var a = document.createElement("a");
    a.href = l;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "Falar no WhatsApp");
    a.style.cssText =
      "position:fixed;right:16px;bottom:80px;z-index:99999;width:56px;height:56px;border-radius:50%;background:#25D366;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 14px rgba(0,0,0,.25)";
    a.innerHTML =
      '<svg viewBox="0 0 32 32" width="30" height="30" fill="#fff"><path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.1 1.6 5.9L4 29l8.3-1.6c1.7.9 3.7 1.4 5.7 1.4 6.6 0 12-5.4 12-12S22.6 3 16 3zm0 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-4.9 1 1-4.8-.3-.4c-1-1.6-1.5-3.4-1.5-5.3 0-5.5 4.5-10 10-10s10 4.5 10 10-4.4 10.1-9.9 10.1zm5.5-7.4c-.3-.2-1.8-.9-2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1c-.3-.2-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1s0-.5.1-.7l.5-.6c.2-.2.2-.3.3-.5s0-.4 0-.6-.7-1.7-1-2.3c-.2-.5-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.1 1.1-1.1 2.7 1.2 3.1 1.3 3.3c.2.2 2.3 3.6 5.6 4.9.8.3 1.4.5 1.9.7.8.2 1.5.2 2.1.1.6-.1 1.8-.7 2.1-1.5.3-.7.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"/></svg>';
    document.body.appendChild(a);
  }

  function run() {
    try {
      each(document, "#shopify-section-barra-topo-vision", function (timer) { timer.remove(); });
      aplicarMarca();
      aplicarBanners();
      if (L.produto) aplicarPaginaProduto();
      else aplicarProdutos();
      botaoWhatsapp();
    } catch (e) {
      console.error("tenant-runtime", e);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
