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

    var compra = waLink("Olá! Quero comprar agora: " + p.titulo + " (" + brl(p.preco) + ")");

    each(document, ".product-form__add-button", function (button) {
      var comprarAgora = button.id === "StickyBuyNow";
      button.type = "button";
      button.removeAttribute("onclick");
      button.disabled = !!p.esgotado;
      var label = button.querySelector(".loader-button__text") || button;
      label.textContent = p.esgotado
        ? "ESGOTADO"
        : comprarAgora
          ? "COMPRAR AGORA"
          : "ADICIONAR AO CARRINHO";
      button.addEventListener(
        "click",
        function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (p.esgotado) return;
          if (comprarAgora) {
            if (compra) window.open(compra, "_blank", "noopener");
          } else {
            Carrinho.adicionar(p, 1);
          }
        },
        true,
      );
    });


    each(document, 'form[action*="cart/add"]', function (form) {
      form.addEventListener(
        "submit",
        function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (!p.esgotado) Carrinho.adicionar(p, 1);
        },
        true,
      );
    });
  }

  /* ------------------------- Carrinho da loja ------------------------- */
  var Carrinho = (function () {
    var chave = "lojora:carrinho:" + (L.slug || "loja");
    var itens = [];
    var painel = null;
    var badge = null;

    try {
      itens = JSON.parse(localStorage.getItem(chave) || "[]");
      if (!Array.isArray(itens)) itens = [];
    } catch (e) {
      itens = [];
    }

    function salvar() {
      try {
        localStorage.setItem(chave, JSON.stringify(itens));
      } catch (e) {}
    }
    function total() {
      return itens.reduce(function (s, i) {
        return s + i.preco * i.quantidade;
      }, 0);
    }
    function quantidadeTotal() {
      return itens.reduce(function (s, i) {
        return s + i.quantidade;
      }, 0);
    }

    function adicionar(p, qtd) {
      if (!p || p.esgotado) return;
      var existente = itens.filter(function (i) {
        return i.id === p.id;
      })[0];
      if (existente) existente.quantidade += qtd || 1;
      else
        itens.push({
          id: p.id,
          titulo: p.titulo,
          preco: p.preco,
          imagem: p.imagem || null,
          quantidade: qtd || 1,
        });
      salvar();
      render();
      abrir();
    }

    function alterar(id, delta) {
      var item = itens.filter(function (i) {
        return i.id === id;
      })[0];
      if (!item) return;
      item.quantidade += delta;
      if (item.quantidade < 1)
        itens = itens.filter(function (i) {
          return i.id !== id;
        });
      salvar();
      render();
    }

    function montar() {
      if (painel) return;

      var estilo = document.createElement("style");
      estilo.textContent =
        "#lojora-cart-fab{position:fixed;right:16px;bottom:148px;z-index:99999;width:56px;height:56px;border:0;" +
        "border-radius:50%;background:#111;color:#fff;display:flex;align-items:center;justify-content:center;" +
        "box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer}" +
        "#lojora-cart-fab span{position:absolute;top:-4px;right:-4px;min-width:20px;height:20px;border-radius:10px;" +
        "background:" + (L.cor || "#c00") + ";color:#fff;font-size:11px;line-height:20px;text-align:center;padding:0 5px}" +
        "#lojora-cart{position:fixed;inset:0;z-index:100000;display:none}" +
        "#lojora-cart.aberto{display:block}" +
        "#lojora-cart .lc-overlay{position:absolute;inset:0;background:rgba(0,0,0,.45)}" +
        "#lojora-cart .lc-painel{position:absolute;top:0;right:0;bottom:0;width:min(420px,92vw);background:#fff;" +
        "display:flex;flex-direction:column;font-family:inherit;color:#111}" +
        "#lojora-cart header{display:flex;align-items:center;justify-content:space-between;padding:16px 18px;" +
        "border-bottom:1px solid #e6e6e6;font-size:12px;letter-spacing:.16em;text-transform:uppercase}" +
        "#lojora-cart .lc-itens{flex:1;overflow:auto;padding:12px 18px}" +
        "#lojora-cart .lc-item{display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #f0f0f0}" +
        "#lojora-cart .lc-item img{width:64px;height:64px;object-fit:cover;background:#f4f4f4}" +
        "#lojora-cart .lc-item b{display:block;font-size:13px;font-weight:500;margin-bottom:4px}" +
        "#lojora-cart .lc-qtd{display:flex;align-items:center;gap:10px;margin-top:6px}" +
        "#lojora-cart .lc-qtd button{width:26px;height:26px;border:1px solid #ddd;background:#fff;cursor:pointer}" +
        "#lojora-cart footer{border-top:1px solid #e6e6e6;padding:16px 18px;display:grid;gap:10px}" +
        "#lojora-cart input,#lojora-cart select,#lojora-cart textarea{width:100%;padding:10px;border:1px solid #ddd;" +
        "font-size:13px;font-family:inherit;background:#fff;color:#111}" +
        "#lojora-cart .lc-total{display:flex;justify-content:space-between;font-size:14px;font-weight:600}" +
        "#lojora-cart .lc-finalizar{padding:14px;border:0;background:" + (L.cor || "#111") + ";color:#fff;" +
        "text-transform:uppercase;letter-spacing:.12em;font-size:13px;cursor:pointer}" +
        "#lojora-cart .lc-msg{font-size:12px;color:#666;text-align:center}";
      document.head.appendChild(estilo);

      var fab = document.createElement("button");
      fab.id = "lojora-cart-fab";
      fab.type = "button";
      fab.setAttribute("aria-label", "Abrir carrinho");
      fab.innerHTML =
        '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="1.8" ' +
        'stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"></circle>' +
        '<circle cx="20" cy="21" r="1"></circle>' +
        '<path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path></svg><span>0</span>';
      fab.addEventListener("click", abrir);
      document.body.appendChild(fab);
      badge = fab.querySelector("span");

      painel = document.createElement("div");
      painel.id = "lojora-cart";
      painel.innerHTML =
        '<div class="lc-overlay" data-fechar></div>' +
        '<aside class="lc-painel">' +
        "<header><span>Carrinho</span><button type='button' data-fechar style='border:0;background:none;font-size:20px;cursor:pointer'>&times;</button></header>" +
        '<div class="lc-itens"></div>' +
        "<footer>" +
        '<div class="lc-total"><span>Total</span><span data-total>R$ 0,00</span></div>' +
        '<input data-nome placeholder="Seu nome" />' +
        '<input data-telefone placeholder="Seu WhatsApp (DDD + número)" />' +
        "<select data-pagamento>" +
        '<option value="pix">Pix</option>' +
        '<option value="cartao">Cartão de crédito</option>' +
        '<option value="boleto">Boleto</option>' +
        '<option value="whatsapp">Combinar no WhatsApp</option>' +
        "</select>" +
        '<button type="button" class="lc-finalizar">Finalizar pedido</button>' +
        '<div class="lc-msg"></div>' +
        "</footer></aside>";
      document.body.appendChild(painel);

      each(painel, "[data-fechar]", function (el) {
        el.addEventListener("click", fechar);
      });
      painel.querySelector(".lc-finalizar").addEventListener("click", finalizar);
    }

    function render() {
      montar();
      var lista = painel.querySelector(".lc-itens");
      lista.innerHTML = "";
      if (!itens.length) {
        lista.innerHTML = '<p class="lc-msg" style="padding:24px 0">Seu carrinho está vazio.</p>';
      }
      itens.forEach(function (i) {
        var el = document.createElement("div");
        el.className = "lc-item";
        el.innerHTML =
          (i.imagem ? '<img src="' + i.imagem + '" alt="" />' : '<img alt="" />') +
          "<div style='flex:1'><b></b><span style='font-size:13px'>" +
          brl(i.preco) +
          "</span>" +
          '<div class="lc-qtd"><button type="button" data-menos>-</button><span>' +
          i.quantidade +
          '</span><button type="button" data-mais>+</button></div></div>';
        el.querySelector("b").textContent = i.titulo;
        el.querySelector("[data-menos]").addEventListener("click", function () {
          alterar(i.id, -1);
        });
        el.querySelector("[data-mais]").addEventListener("click", function () {
          alterar(i.id, 1);
        });
        lista.appendChild(el);
      });
      painel.querySelector("[data-total]").textContent = brl(total());
      if (badge) {
        badge.textContent = String(quantidadeTotal());
        badge.style.display = quantidadeTotal() ? "block" : "none";
      }
    }

    function abrir() {
      render();
      painel.classList.add("aberto");
    }
    function fechar() {
      if (painel) painel.classList.remove("aberto");
    }

    function finalizar() {
      if (!itens.length) return;
      var msg = painel.querySelector(".lc-msg");
      var botao = painel.querySelector(".lc-finalizar");
      botao.disabled = true;
      msg.textContent = "Registrando seu pedido...";

      fetch("/api/public/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: L.slug,
          cliente_nome: painel.querySelector("[data-nome]").value || null,
          cliente_telefone: painel.querySelector("[data-telefone]").value || null,
          forma_pagamento: painel.querySelector("[data-pagamento]").value,
          itens: itens.map(function (i) {
            return { id: i.id, quantidade: i.quantidade };
          }),
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          botao.disabled = false;
          if (!data || !data.ok) {
            msg.textContent = (data && data.error) || "Não foi possível finalizar o pedido.";
            return;
          }
          itens = [];
          salvar();
          render();
          msg.textContent = "Pedido " + data.numero + " registrado!";
          if (data.whatsappUrl) window.open(data.whatsappUrl, "_blank", "noopener");
        })
        .catch(function () {
          botao.disabled = false;
          msg.textContent = "Falha de conexão. Tente novamente.";
        });
    }

    return { adicionar: adicionar, abrir: abrir, iniciar: render };
  })();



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

  function corrigirLinksHome() {
    var home = "/loja/" + encodeURIComponent(L.slug);
    each(document, "a[href]", function (a) {
      var href = a.getAttribute("href") || "";
      var url;
      try {
        url = new URL(href, window.location.origin);
      } catch (e) {
        return;
      }
      var caminho = url.pathname.replace(/\/+$/, "");
      var ehHome =
        caminho === "" ||
        /(^|\/)index\.html$/.test(url.pathname) ||
        (url.hostname.indexOf("karinapratas") !== -1 && caminho === "");
      if (!ehHome) return;
      // Mantém âncoras internas (ex.: index.html#secao)
      var hash = href.indexOf("#") !== -1 ? href.slice(href.indexOf("#")) : "";
      a.setAttribute("href", home + hash);
    });

    each(document, ".header__logo-link .visually-hidden", function (el) {
      el.textContent = L.nome + " ";
    });
  }

  function run() {
    try {
      each(document, "#shopify-section-barra-topo-vision", function (timer) { timer.remove(); });
      corrigirLinksHome();
      aplicarMarca();
      aplicarBanners();
      if (L.produto) aplicarPaginaProduto();
      else aplicarProdutos();
      botaoWhatsapp();
      Carrinho.iniciar();

    } catch (e) {
      console.error("tenant-runtime", e);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
