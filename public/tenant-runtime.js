/* Personaliza o layout base com os dados da loja do cliente (SaaS multi-loja). */
(function () {
  var L = window.__LOJA__;
  var PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="750"><rect width="100%" height="100%" fill="#f0f0f0"/><text x="50%" y="50%" font-family="sans-serif" font-size="28" fill="#aaa" text-anchor="middle">Sem foto</text></svg>',
    );
  if (!L) return;

  function brl(cents) {
    return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
  }
  function waLink(texto) {
    if (!L.whatsapp) return null;
    return (
      "https://wa.me/" + L.whatsapp + "?text=" + encodeURIComponent(texto || "Olá! Vim pela loja " + L.nome)
    );
  }
  function each(sel, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(sel), fn);
  }

  function aplicarMarca() {
    if (L.cor) {
      var s = document.createElement("style");
      s.textContent =
        ":root{--primary-button-background:" +
        L.cor +
        ";--accent:" +
        L.cor +
        ";}.botao-card-embaixo,.button--primary{background-color:" +
        L.cor +
        " !important;border-color:" +
        L.cor +
        " !important;}";
      document.head.appendChild(s);
    }

    if (L.logo) {
      each(".header__logo-image, .header__logo img, .footer__logo img", function (img) {
        img.removeAttribute("srcset");
        img.src = L.logo;
        img.alt = L.nome;
      });
    }
    each(".header__logo-link", function (a) {
      a.setAttribute("href", "/loja/" + L.slug);
    });

    if (L.anuncio) {
      var itens = document.querySelectorAll(".announcement-bar__item");
      if (itens.length) {
        Array.prototype.forEach.call(itens, function (el, i) {
          if (i === 0) {
            el.textContent = L.anuncio;
            el.removeAttribute("hidden");
          } else el.remove();
        });
      } else {
        var bar = document.createElement("div");
        bar.textContent = L.anuncio;
        bar.style.cssText =
          "background:" + (L.cor || "#111") + ";color:#fff;text-align:center;padding:8px 12px;font-size:13px";
        document.body.insertBefore(bar, document.body.firstChild);
      }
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
      var f = document.querySelector(".footer__copyright, .footer .copyright, footer p");
      if (f) f.textContent = L.rodape;
    }

    each('a[href*="instagram.com"]', function (a) {
      if (L.instagram) a.href = L.instagram;
      else a.remove();
    });
    each('a[href*="facebook.com"]', function (a) {
      if (L.facebook) a.href = L.facebook;
      else a.remove();
    });
  }

  function aplicarBanners() {
    if (!L.banners.length) return;
    var i = 0;
    each(".banner-block img, .slideshow img, .image-banner img", function (img) {
      var b = L.banners[i++ % L.banners.length];
      if (!b || !b.imagem) return;
      img.removeAttribute("srcset");
      img.src = b.imagem;
    });
  }

  function preencherCard(card, p) {
    each2(card, ".product-item__primary-image, .product-item__secondary-image", function (img) {
      img.removeAttribute("srcset");
      img.removeAttribute("sizes");
      img.src = p.imagem || PLACEHOLDER;
      img.alt = p.titulo;
    });
    each2(card, ".product-item-meta__title", function (a) {
      a.textContent = p.titulo;
      a.setAttribute("href", waLink("Olá! Tenho interesse no produto: " + p.titulo) || "#");
      a.setAttribute("target", "_blank");
    });
    var precoAtual = card.querySelector(".price--highlight, .price");
    if (precoAtual) precoAtual.textContent = brl(p.preco);
    var precoAntigo = card.querySelector(".price--compare");
    if (precoAntigo) {
      if (p.precoAntigo) precoAntigo.textContent = brl(p.precoAntigo);
      else precoAntigo.remove();
    }
    var parcela = card.querySelector(".product-item__installment");
    if (parcela) parcela.innerHTML = "Ou 10x de <b>" + brl(Math.round(p.preco / 10)) + "</b> sem juros";
    var label = card.querySelector(".product-item__label-list");
    if (label) {
      if (p.esgotado) {
        label.innerHTML = '<span class="label">ESGOTADO</span>';
      } else if (p.precoAntigo && p.precoAntigo > p.preco) {
        label.innerHTML =
          '<span class="label label--highlight">' +
          Math.round(((p.precoAntigo - p.preco) / p.precoAntigo) * 100) +
          "% OFF</span>";
      } else {
        label.remove();
      }
    }
    if (p.controlarEstoque && !p.esgotado && p.estoque <= 5) {
      var aviso = document.createElement("p");
      aviso.textContent = "Últimas " + p.estoque + " unidades";
      aviso.style.cssText = "font-size:12px;color:#b12704;margin:4px 0 0";
      var meta = card.querySelector(".product-item-meta") || card;
      meta.appendChild(aviso);
    }
    each2(card, "a[href]", function (a) {
      if (a.classList.contains("product-item-meta__title")) return;
      a.setAttribute("href", waLink("Olá! Tenho interesse no produto: " + p.titulo) || "#");
      a.setAttribute("target", "_blank");
    });
    each2(card, "button", function (b) {
      b.type = "button";
      b.removeAttribute("aria-controls");
      if (p.esgotado) {
        b.textContent = "ESGOTADO";
        b.disabled = true;
        b.style.opacity = "0.6";
        b.style.cursor = "not-allowed";
        return;
      }
      b.onclick = function () {
        var l = waLink("Olá! Quero comprar: " + p.titulo + " (" + brl(p.preco) + ")");
        if (l) window.open(l, "_blank");
      };
    });
    each2(card, "quick-buy-popover, quick-buy-drawer, product-form", function (el) {
      el.remove();
    });
  }

  function each2(root, sel, fn) {
    Array.prototype.forEach.call(root.querySelectorAll(sel), fn);
  }

  function aplicarProdutos() {
    var listas = document.querySelectorAll(".product-list");
    if (!listas.length) return;

    Array.prototype.forEach.call(listas, function (lista) {
      var cards = lista.querySelectorAll("product-item");
      if (!cards.length) return;
      var modelo = cards[0].cloneNode(true);

      if (!L.produtos.length) {
        lista.closest("section") ? lista.closest("section").remove() : lista.remove();
        return;
      }

      Array.prototype.forEach.call(cards, function (c) {
        c.remove();
      });

      L.produtos.forEach(function (p) {
        var card = modelo.cloneNode(true);
        preencherCard(card, p);
        lista.appendChild(card);
      });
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

  function limpar() {
    // remove elementos dependentes da Shopify original
    each("cart-drawer, .cart-drawer, .predictive-search, #timer_karina", function (el) {
      el.remove();
    });
    // remove contadores herdados que mostram "NaN"
    each('[class*="timer" i], [id*="timer" i], [class*="countdown" i], [id*="countdown" i]', function (el) {
      if (!el.querySelector("product-item")) el.remove();
    });
    each("body *", function (el) {
      if (!el.isConnected) return;
      var txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (txt.indexOf("NaN") === -1 || txt.length > 120) return;
      if (el.querySelector("product-item")) return;
      var alvo = el;
      while (
        alvo.parentElement &&
        alvo.parentElement !== document.body &&
        !alvo.parentElement.querySelector("product-item") &&
        (alvo.parentElement.textContent || "").replace(/\s+/g, " ").trim().length <= 120
      ) {
        alvo = alvo.parentElement;
      }
      alvo.remove();
    });
  }

  function run() {
    try {
      limpar();
      aplicarMarca();
      aplicarBanners();
      aplicarProdutos();
      botaoWhatsapp();
    } catch (e) {
      console.error("tenant-runtime", e);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
