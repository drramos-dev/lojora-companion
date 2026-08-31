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

    // Faixa promocional do carrinho: só aparece se o lojista escrever um texto.
    each(document, ".kp-berloque-progress", function (el) {
      var titulo = el.querySelector(".kp-berloque-progress__title");
      if (L.avisoCarrinho) {
        el.style.display = "";
        if (titulo) titulo.textContent = L.avisoCarrinho;
      } else {
        el.style.display = "none";
      }
    });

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

  /* ---- Carrinho: usa o mini-cart nativo do template (nada é criado novo) ---- */
  var Carrinho = (function () {
    var chave = "lojora:carrinho:" + (L.slug || "loja");
    var itens = [];

    try {
      itens = JSON.parse(localStorage.getItem(chave) || "[]");
      if (!Array.isArray(itens)) itens = [];
    } catch (e) {
      itens = [];
    }

    function drawer() {
      return document.getElementById("mini-cart");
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

    function conteudo() {
      var d = drawer();
      if (!d) return null;
      var alvo = d.querySelector("[data-lojora-cart-body]");
      if (alvo) return alvo;
      alvo = d.querySelector(".drawer__content");
      if (!alvo) {
        alvo = document.createElement("div");
        alvo.className = "drawer__content";
        d.appendChild(alvo);
      }
      alvo.setAttribute("data-lojora-cart-body", "");
      alvo.classList.remove("drawer__content--center");
      alvo.style.cssText = "display:flex;flex-direction:column;flex:1;min-height:0;padding:0";
      return alvo;
    }

    function render() {
      var alvo = conteudo();
      if (!alvo) return;
      atualizarBolha();

      if (!itens.length) {
        alvo.innerHTML =
          '<div style="padding:32px 18px;text-align:center"><p>Sua sacola de compras está vazia</p></div>';
        return;
      }

      alvo.innerHTML =
        '<div data-lc-itens style="flex:1;overflow:auto;padding:12px 18px"></div>' +
        '<div data-lc-rodape style="border-top:1px solid #e6e6e6;padding:16px 18px;display:grid;gap:10px">' +
        '<div style="display:flex;justify-content:space-between;font-size:14px;font-weight:600">' +
        "<span>Total</span><span data-total></span></div>" +
        '<input data-nome placeholder="Seu nome" style="width:100%;padding:10px;border:1px solid #ddd;font:inherit;font-size:13px" />' +
        '<input data-telefone placeholder="Seu WhatsApp (DDD + número)" style="width:100%;padding:10px;border:1px solid #ddd;font:inherit;font-size:13px" />' +
        '<select data-pagamento style="width:100%;padding:10px;border:1px solid #ddd;font:inherit;font-size:13px">' +
        '<option value="pix">Pix</option><option value="cartao">Cartão de crédito</option>' +
        '<option value="boleto">Boleto</option><option value="whatsapp">Combinar no WhatsApp</option></select>' +
        '<button type="button" class="button button--primary lc-finalizar">Finalizar pedido</button>' +
        '<div class="lc-msg" style="font-size:12px;color:#666;text-align:center"></div></div>';

      var lista = alvo.querySelector("[data-lc-itens]");
      itens.forEach(function (i) {
        var el = document.createElement("div");
        el.style.cssText = "display:flex;gap:12px;padding:12px 0;border-bottom:1px solid #f0f0f0";
        el.innerHTML =
          '<img src="' + (i.imagem || "") + '" alt="" style="width:64px;height:64px;object-fit:cover;background:#f4f4f4" />' +
          "<div style='flex:1'><b style='display:block;font-size:13px;font-weight:500;margin-bottom:4px'></b>" +
          "<span style='font-size:13px'>" + brl(i.preco) + "</span>" +
          '<div style="display:flex;align-items:center;gap:10px;margin-top:6px">' +
          '<button type="button" data-menos style="width:26px;height:26px;border:1px solid #ddd;background:#fff">-</button>' +
          "<span>" + i.quantidade + "</span>" +
          '<button type="button" data-mais style="width:26px;height:26px;border:1px solid #ddd;background:#fff">+</button>' +
          "</div></div>";
        el.querySelector("b").textContent = i.titulo;
        el.querySelector("[data-menos]").addEventListener("click", function () {
          alterar(i.id, -1);
        });
        el.querySelector("[data-mais]").addEventListener("click", function () {
          alterar(i.id, 1);
        });
        lista.appendChild(el);
      });

      alvo.querySelector("[data-total]").textContent = brl(total());
      alvo.querySelector(".lc-finalizar").addEventListener("click", finalizar);
    }

    function atualizarBolha() {
      var q = quantidadeTotal();
      each(document, "cart-count, .header__cart-count", function (el) {
        el.textContent = String(q);
        el.style.display = q ? "" : "none";
      });
    }

    function abrir() {
      var d = drawer();
      if (!d) return;
      try {
        d.open = true;
      } catch (e) {}
      d.setAttribute("open", "");
    }

    function finalizar() {
      if (!itens.length) return;
      var alvo = conteudo();
      var msg = alvo.querySelector(".lc-msg");
      var botao = alvo.querySelector(".lc-finalizar");
      botao.disabled = true;
      msg.textContent = "Registrando seu pedido...";

      fetch("/api/public/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: L.slug,
          cliente_nome: alvo.querySelector("[data-nome]").value || null,
          cliente_telefone: alvo.querySelector("[data-telefone]").value || null,
          forma_pagamento: alvo.querySelector("[data-pagamento]").value,
          itens: itens.map(function (i) {
            return { id: i.id, quantidade: i.quantidade };
          }),
        }),
      })
        .then(function (r) {
          return r.json();
        })
        .then(function (data) {
          if (!data || !data.ok) {
            botao.disabled = false;
            msg.textContent = (data && data.error) || "Não foi possível finalizar o pedido.";
            return;
          }
          var numero = data.numero;
          itens = [];
          salvar();
          render();
          var m = conteudo().querySelector("p");
          if (m) m.textContent = "Pedido " + numero + " registrado!";
          if (data.whatsappUrl) window.open(data.whatsappUrl, "_blank", "noopener");
        })
        .catch(function () {
          botao.disabled = false;
          msg.textContent = "Falha de conexão. Tente novamente.";
        });
    }

    function iniciar() {
      render();
      // o ícone de carrinho do template já abre o mini-cart; garante o conteúdo atualizado
      each(document, '[aria-controls="mini-cart"]', function (el) {
        el.addEventListener("click", function () {
          render();
        });
      });
    }

    return { adicionar: adicionar, abrir: abrir, iniciar: iniciar };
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
