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
      if (/karina/i.test(textNode.nodeValue || "") && /@/.test(textNode.nodeValue || "")) {
        var contactLine = parent.closest("p");
        if (contactLine) contactLine.remove();
        return;
      }
      textNode.nodeValue = textNode.nodeValue
        .replace(/Lojora/gi, L.nome)
        .replace(/Karina/gi, L.nome);
    });

    each(footer, "img", function (img) {
      if (/karina|logotipo/i.test((img.src || "") + " " + (img.alt || ""))) {
        if (L.logo) {
          img.removeAttribute("srcset");
          img.src = L.logo;
          img.alt = L.nome;
        } else {
          img.replaceWith(logoFallback("lojora-logo-fallback--rodape"));
        }
      }
    });
  }

  function logoFallback(classeExtra) {
    var span = document.createElement("span");
    span.className = "lojora-logo-fallback" + (classeExtra ? " " + classeExtra : "");
    span.setAttribute("role", "img");
    span.setAttribute("aria-label", L.nome);
    span.textContent = L.nome;
    return span;
  }

  function logoInicial() {
    var span = document.createElement("span");
    span.className = "lojora-logo-inicial";
    span.setAttribute("aria-label", L.nome);
    span.textContent = (L.nome || "L").trim().charAt(0).toUpperCase() || "L";
    return span;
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
      "font-size:14px!important;line-height:48px!important;letter-spacing:.02em!important;" +
      "padding:0!important;margin:0!important;text-align:center!important}" +
      "#shopify-section-announcement-bar .announcement-bar__item{" +
      "min-width:0!important;overflow:hidden!important;padding:0!important}" +
      "@media screen and (max-width:740px){" +
      "#shopify-section-announcement-bar .announcement-bar__message," +
      "#shopify-section-announcement-bar .announcement-bar__message p{font-size:12px!important;line-height:40px!important}}" +
       "";
    document.head.appendChild(layout);

    if (L.cor) {
      var s = document.createElement("style");
      s.textContent =
        ":root{--primary-button-background:" + L.cor + ";--accent:" + L.cor + ";}";
      document.head.appendChild(s);
    }

    // Logo escura some em áreas escuras (rodapé e menu hambúrguer têm fundo preto).
    // Quando o lojista ativa "logoInvertido" nas cores da loja, invertemos a logo
    // apenas nessas áreas — o header (fundo claro) mantém a logo original.
    if (L.tema && L.tema.logoInvertido) {
      var invertCss = document.createElement("style");
      invertCss.textContent =
        ".footer__logo img, .footer-logo img, .mobile-menu__logo img, .drawer__logo img," +
        ".mobile-menu img[src*='logo'], .drawer img[src*='logo']" +
        "{filter:invert(1) grayscale(1) brightness(2)!important}";
      document.head.appendChild(invertCss);
    }


    if (L.logo) {
      each(document, ".header__logo-image, .header__logo img, .footer__logo img, .footer-logo img, .mobile-menu__logo img, .drawer__logo img", function (img) {
        img.removeAttribute("srcset");
        img.removeAttribute("width");
        img.removeAttribute("height");
        img.src = L.logo;
        img.alt = L.nome;
      });
    } else {
      // Sem logo: remove as imagens de marca do template e mostra o nome da loja.
      var fallbackCss = document.createElement("style");
      fallbackCss.textContent =
        ".lojora-logo-fallback{display:inline-flex!important;align-items:center!important;justify-content:center!important;" +
        "width:auto!important;height:auto!important;max-width:125px!important;object-fit:contain!important;" +
        "font-family:var(--heading-font-family,serif)!important;font-size:18px!important;font-weight:600!important;" +
        "letter-spacing:.04em!important;text-align:center!important;color:inherit!important;" +
        "white-space:normal!important;line-height:1.2!important;overflow:hidden!important}" +
        "@media screen and (min-width:741px){.lojora-logo-fallback{max-width:180px!important;font-size:20px!important}}" +
        ".lojora-logo-fallback--rodape{width:220px!important;max-width:220px!important;height:auto!important;min-height:44px!important;font-size:20px!important}" +
        ".lojora-logo-inicial{display:inline-flex!important;align-items:center!important;justify-content:center!important;" +
        "width:36px!important;height:36px!important;border-radius:50%!important;" +
        "font-size:16px!important;font-weight:700!important;color:inherit!important;border:1px solid currentColor!important}";
      document.head.appendChild(fallbackCss);
      each(document, ".header__logo-image, .header__logo img, .footer__logo img, .footer-logo img, .mobile-menu__logo img, .drawer__logo img", function (img) {
        img.replaceWith(logoFallback());
      });
      // Última varredura: nenhuma imagem de marca de outra loja pode sobrar.
      each(document, "img", function (img) {
        if (/karina|logotipo/i.test((img.src || "") + " " + (img.alt || ""))) {
          img.replaceWith(logoFallback());
        }
      });
      // Botão/sacola com identidade da loja usa a inicial do nome.
      each(document, ".header__cart-icon, .header__icon--cart, .cart-count-bubble, [data-lojora-marca]", function (el) {
        if (el.querySelector("img")) {
          el.textContent = "";
          el.appendChild(logoInicial());
        }
      });
    }

    // O template possui três imagens de sacola independentes (header, drawer e
    // menu fixo mobile). Reaplica o ícone do tenant no navegador para cobrir
    // HTML em cache e qualquer trecho recriado pelos scripts do tema.
    if (L.iconeCarrinho) {
      each(document, ".header__custom-cart-icon, .bottom-menu-center img, #mini-cart .drawer__header img", function (img) {
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        img.src = L.iconeCarrinho;
        img.alt = "Carrinho";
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
        window.location.href = link;
      }, true);
    });

    each(card, "button", function (b) {
      b.addEventListener(
        "click",
        function (e) {
          e.preventDefault();
          e.stopPropagation();
          abrirProdutoDrawer(p);
        },
        true,
      );
    });
  }

  function variantesValidas(p) {
    return Array.isArray(p && p.variantes) ? p.variantes.filter(function (v) {
      return v && v.id && String(v.titulo || "").trim();
    }) : [];
  }

  function rotuloVariantes(variantes) {
    return variantes.length && variantes.every(function (v) {
      return /^[A-Za-zÀ-ú]$/.test(String(v.titulo || "").trim());
    }) ? "Letra" : "Tamanho";
  }

  function abrirProdutoDrawer(p) {
    if (!p || p.esgotado) return;
    var anterior = document.querySelector(".lpd-fundo");
    if (anterior) anterior.remove();
    estilosCompra();

    var variantes = variantesValidas(p);
    var rotulo = rotuloVariantes(variantes);
    var escolhida = null;
    var quantidade = 1;
    var fundo = document.createElement("div");
    fundo.className = "lpd-fundo";
    fundo.innerHTML =
      '<aside class="lpd" role="dialog" aria-modal="true" aria-label="Escolher opções">' +
      '<header class="lpd-cab"><span>Escolher opções</span><button type="button" class="lpd-x" aria-label="Fechar">×</button></header>' +
      '<div class="lpd-conteudo"><div class="lpd-produto"><img class="lpd-foto" alt="" />' +
      '<div class="lpd-info"><span class="lpd-marca"></span><strong class="lpd-titulo"></strong>' +
      '<div><b class="lpd-preco"></b><s class="lpd-antigo"></s></div></div></div>' +
      '<div class="lpd-variantes"><p class="lpd-rotulo"></p><div class="lpd-opcoes"></div></div>' +
      '<div class="lpd-qtd"><span>Quantidade:</span><div><button type="button" data-menos aria-label="Diminuir">−</button><b data-qtd>1</b><button type="button" data-mais aria-label="Aumentar">+</button></div></div>' +
      '<p class="lpd-erro" aria-live="polite"></p></div>' +
      '<footer class="lpd-acoes"><button type="button" class="lpd-add">ADICIONAR NA SACOLA</button>' +
      '<button type="button" class="lpd-rapida">COMPRA RÁPIDA</button>' +
      '<a class="lpd-detalhes">Ver detalhes</a></footer></aside>';

    var foto = fundo.querySelector(".lpd-foto");
    if (p.imagem) foto.src = p.imagem; else foto.style.display = "none";
    foto.alt = p.titulo || "Produto";
    fundo.querySelector(".lpd-marca").textContent = L.nome || "";
    fundo.querySelector(".lpd-titulo").textContent = p.titulo || "";
    fundo.querySelector(".lpd-preco").textContent = brl(p.preco);
    var antigo = fundo.querySelector(".lpd-antigo");
    antigo.textContent = p.precoAntigo && p.precoAntigo > p.preco ? brl(p.precoAntigo) : "";
    fundo.querySelector(".lpd-detalhes").href = produtoLink(p);

    var blocoVariantes = fundo.querySelector(".lpd-variantes");
    if (!variantes.length) blocoVariantes.style.display = "none";
    else {
      fundo.querySelector(".lpd-rotulo").textContent = rotulo.toUpperCase() + ": SELECIONE";
      var opcoes = fundo.querySelector(".lpd-opcoes");
      variantes.forEach(function (v) {
        var op = document.createElement("button");
        op.type = "button";
        op.className = "lpd-opcao";
        op.textContent = v.titulo;
        op.addEventListener("click", function () {
          escolhida = v;
          each(opcoes, ".lpd-opcao", function (item) { item.classList.remove("on"); });
          op.classList.add("on");
          fundo.querySelector(".lpd-rotulo").textContent = rotulo.toUpperCase() + ": " + v.titulo;
          fundo.querySelector(".lpd-erro").textContent = "";
          fundo.querySelector(".lpd-preco").textContent = brl(v.preco_centavos != null ? v.preco_centavos : p.preco);
        });
        opcoes.appendChild(op);
      });
    }

    function fechar() {
      fundo.classList.remove("aberto");
      window.setTimeout(function () { fundo.remove(); }, 220);
      document.documentElement.style.overflow = "";
    }
    function confirmar(compraRapida) {
      if (variantes.length && !escolhida) {
        fundo.querySelector(".lpd-erro").textContent = "Escolha " + (rotulo === "Letra" ? "a letra" : "o tamanho") + " para continuar.";
        return;
      }
      var item = {
        id: p.id,
        varianteId: escolhida ? escolhida.id : null,
        titulo: p.titulo + (escolhida ? " — " + rotulo + ": " + escolhida.titulo : ""),
        preco: escolhida && escolhida.preco_centavos != null ? escolhida.preco_centavos : p.preco,
        imagem: p.imagem,
        esgotado: p.esgotado,
      };
      fechar();
      Carrinho.adicionar(item, quantidade, true);
      if (compraRapida) window.setTimeout(Carrinho.abrir, 240);
    }
    fundo.querySelector("[data-menos]").addEventListener("click", function () {
      quantidade = Math.max(1, quantidade - 1);
      fundo.querySelector("[data-qtd]").textContent = String(quantidade);
    });
    fundo.querySelector("[data-mais]").addEventListener("click", function () {
      quantidade = Math.min(99, quantidade + 1);
      fundo.querySelector("[data-qtd]").textContent = String(quantidade);
    });
    fundo.querySelector(".lpd-x").addEventListener("click", fechar);
    fundo.addEventListener("click", function (e) { if (e.target === fundo) fechar(); });
    fundo.querySelector(".lpd-add").addEventListener("click", function () { confirmar(false); });
    fundo.querySelector(".lpd-rapida").addEventListener("click", function () { confirmar(true); });
    document.body.appendChild(fundo);
    document.documentElement.style.overflow = "hidden";
    window.requestAnimationFrame(function () { fundo.classList.add("aberto"); });
  }

  function estilosCompra() {
    if (document.getElementById("lojora-compra-css")) return;
    var style = document.createElement("style");
    style.id = "lojora-compra-css";
    style.textContent =
      ".lpd-fundo,.lco-fundo{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.48);opacity:0;transition:opacity .22s ease}" +
      ".lpd-fundo.aberto,.lco-fundo.aberto{opacity:1}.lpd{position:absolute;right:0;top:0;height:100%;width:min(430px,100%);background:#fff;color:#171717;display:flex;flex-direction:column;transform:translateX(100%);transition:transform .22s ease;font-family:Montserrat,Arial,sans-serif}" +
      ".lpd-fundo.aberto .lpd{transform:translateX(0)}.lpd-cab{height:50px;min-height:50px;border-bottom:1px solid #ddd;display:flex;align-items:center;justify-content:space-between;padding:0 12px;font-size:14px}" +
      ".lpd-x,.lco-x{width:36px;height:36px;background:transparent;border:0;font-size:27px;font-weight:300;color:#111;text-align:center}.lpd-conteudo{padding:22px 12px;overflow:auto;flex:1}" +
      ".lpd-produto{display:flex;gap:23px}.lpd-foto{width:84px;height:106px;object-fit:cover;background:#f3f3f3}.lpd-info{padding-top:10px;min-width:0}.lpd-marca{display:block;font-size:12px;font-weight:600;margin-bottom:4px}" +
      ".lpd-titulo{display:block;font-size:16px;line-height:1.35;margin-bottom:8px}.lpd-preco{font-size:13px}.lpd-antigo{font-size:12px;color:#888;margin-left:9px}.lpd-variantes{margin-top:24px}.lpd-rotulo{font-size:13px;margin:0 0 8px}" +
      ".lpd-opcoes{display:flex;flex-wrap:wrap;gap:6px}.lpd-opcao{height:31px;padding:0 12px;border:1px solid #d8d8d8;background:#fff;color:#111;font-size:11px}.lpd-opcao.on{background:#080808;color:#fff;border-color:#080808}" +
      ".lpd-qtd{margin-top:14px;font-size:13px}.lpd-qtd>span{display:block;margin-bottom:11px}.lpd-qtd>div{display:flex;width:110px;height:40px;align-items:center;justify-content:space-between}.lpd-qtd button{width:36px;height:40px;font-size:18px}.lpd-qtd b{font-weight:400}" +
      ".lpd-erro{min-height:18px;margin:10px 0 0;color:#a00018;font-size:12px}.lpd-acoes{padding:16px 12px 28px;display:grid;gap:8px}.lpd-add,.lpd-rapida{width:100%;height:45px;border:0;font-size:10px;font-weight:600;letter-spacing:.16em;text-align:center}" +
      ".lpd-add{background:#191715!important;color:#fff!important}.lpd-rapida{background:#f184b8!important;color:#111!important}.lpd-detalhes{display:block;text-align:center;text-decoration:underline;margin-top:11px;font-size:12px;color:#555}" +
      ".lco{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:20px}.lco-box{position:relative;width:min(520px,100%);max-height:calc(100vh - 40px);overflow:auto;background:#fff;color:#111;padding:30px;font-family:Montserrat,Arial,sans-serif;transform:translateY(12px);transition:transform .22s ease}" +
      ".lco-fundo.aberto .lco-box{transform:translateY(0)}.lco-x{position:absolute;right:10px;top:8px}.lco-titulo{margin:0 35px 5px 0;font-size:21px;font-weight:600}.lco-sub{font-size:12px;color:#666;margin:0 0 22px}.lco-form{display:grid;gap:12px}.lco-form label{font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em}" +
      ".lco-form input,.lco-form select,.lco-form textarea{display:block;width:100%;margin-top:6px;border:1px solid #d5d5d5;background:#fff;color:#111;padding:0 12px;font-size:13px}.lco-form input,.lco-form select{height:44px}.lco-form textarea{height:76px;padding-top:11px;resize:vertical}" +
      ".lco-total{display:flex;justify-content:space-between;border-top:1px solid #ddd;padding-top:16px;font-size:18px;font-weight:600}.lco-final{height:54px;background:#050505;color:#fff;border:0;text-align:center;font-size:12px;font-weight:700;letter-spacing:.14em}.lco-final[disabled]{opacity:.55}.lco-msg{min-height:16px;text-align:center;font-size:12px;color:#a00018}" +
      "@media(max-width:600px){.lpd{width:100%}.lpd-conteudo{padding:18px 14px}.lpd-acoes{padding:14px 14px 22px}.lco{align-items:flex-end;padding:0}.lco-box{width:100%;max-height:92vh;padding:26px 18px;border-radius:0}}";
    document.head.appendChild(style);
  }


  function aplicarProdutos() {
    var produtos = L.produtos || [];

    each(document, ".product-list", function (lista) {
      if (lista.hasAttribute("data-lojora-secao")) return;
      var cards = lista.querySelectorAll("product-item");
      if (!cards.length) return;

      // Nenhum produto cadastrado: a vitrine fica vazia (sem produtos de exemplo).
      if (!produtos.length) {
        Array.prototype.forEach.call(cards, function (card) {
          var item = card.closest("li, .product-list__item") || card;
          item.remove();
        });
        if (!lista.querySelector("[data-lojora-vazio]")) {
          var aviso = document.createElement("div");
          aviso.setAttribute("data-lojora-vazio", "");
          aviso.style.cssText =
            "grid-column:1/-1;width:100%;padding:48px 20px;text-align:center;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:#777";
          aviso.textContent = "Nenhum produto cadastrado ainda";
          lista.appendChild(aviso);
        }
        return;
      }

      // Um card por produto real: cards excedentes são removidos (nada é repetido).
      Array.prototype.forEach.call(cards, function (card, i) {
        var item = card.closest("li, .product-list__item") || card;
        if (i >= produtos.length) {
          item.remove();
          return;
        }
        preencherCard(card, produtos[i]);
      });
    });
  }

  function aplicarPaginaProduto() {
    var p = L.produto;
    if (!p) return;

    // O HTML-base é uma página de anel e traz tamanhos fixos (12–33) que não
    // pertencem ao produto atual. Essas opções nunca podem participar da compra:
    // somente product_variants do tenant, recebidas em p.variantes, são válidas.
    each(document, ".product-form__variants, product-sticky-form .combo-box", function (el) {
      el.style.setProperty("display", "none", "important");
      el.setAttribute("aria-hidden", "true");
      each(el, "input, select, button", function (control) {
        control.disabled = true;
      });
    });

    // O tema pode recriar o seletor antigo depois do carregamento. Mantém esses
    // controles falsos desativados para que não pisquem nem capturem o toque.
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes || [], function (node) {
          if (!node || node.nodeType !== 1) return;
          var legados = [];
          if (node.matches && node.matches(".product-form__variants, product-sticky-form .combo-box")) legados.push(node);
          if (node.querySelectorAll) legados = legados.concat(Array.prototype.slice.call(node.querySelectorAll(".product-form__variants, product-sticky-form .combo-box")));
          legados.forEach(function (el) {
            el.style.setProperty("display", "none", "important");
            el.setAttribute("aria-hidden", "true");
            each(el, "input, select, button", function (control) { control.disabled = true; });
          });
        });
      });
    }).observe(document.body, { childList: true, subtree: true });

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

    each(document, ".product-form__add-button", function (button) {
      button.type = "button";
      button.removeAttribute("onclick");
      button.disabled = !!p.esgotado;
      var label = button.querySelector(".loader-button__text") || button;
      label.textContent = p.esgotado ? "ESGOTADO" : "ADICIONAR AO CARRINHO";
      button.addEventListener(
        "click",
        function (event) {
          event.preventDefault();
          event.stopPropagation();
          if (p.esgotado) return;
          abrirProdutoDrawer(p);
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
          if (p.esgotado) return;
          abrirProdutoDrawer(p);
        },
        true,
      );
    });

    function temVariantes() {
      return Array.isArray(p.variantes) && p.variantes.some(function (v) {
        return v && v.id && String(v.titulo || "").trim();
      });
    }

    function abrirSeletor() {
      var vs = p.variantes.filter(function (v) {
        return v && v.id && String(v.titulo || "").trim();
      });
      var ehLetra = vs.every(function (v) {
        return /^[A-Za-zÀ-ú]$/.test(String(v.titulo || "").trim());
      });
      var rotulo = ehLetra ? "Letra" : "Tamanho";
      if (!document.getElementById("lojora-vs-css")) {
        var st = document.createElement("style");
        st.id = "lojora-vs-css";
        st.textContent =
          ".lvs-fundo{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:flex-end;justify-content:center}" +
          ".lvs{background:#fff;width:100%;max-width:560px;border-radius:14px 14px 0 0;max-height:88vh;overflow:auto;color:#111;font-family:inherit}" +
          ".lvs-topo{display:flex;gap:16px;padding:22px 20px;border-bottom:1px solid #e5e5e5;position:relative}" +
          ".lvs-topo img{width:90px;height:90px;object-fit:contain;background:#f6f6f6}" +
          ".lvs-marca{font-size:12px;letter-spacing:.12em;margin:0 0 4px}" +
          ".lvs-titulo{font-size:17px;font-weight:600;margin:0 32px 6px 0;line-height:1.25}" +
          ".lvs-preco{font-size:15px;font-weight:600}.lvs-preco s{font-weight:400;color:#888;margin-left:8px}" +
          ".lvs-x{position:absolute;right:14px;top:14px;background:none;border:0;font-size:26px;line-height:1;cursor:pointer;color:#111}" +
          ".lvs-corpo{padding:20px;border-bottom:1px solid #e5e5e5}.lvs-rot{font-size:15px;margin:0 0 12px}" +
          ".lvs-ops{display:flex;flex-wrap:wrap;gap:8px}" +
          ".lvs-op{min-width:44px;height:44px;padding:0 10px;border:1px solid #d6d6d6;border-radius:4px;background:#fff;color:#111;font-size:15px;cursor:pointer}" +
          ".lvs-op.on{background:#111;color:#fff;border-color:#111}" +
          ".lvs-acoes{padding:18px 20px 26px;display:flex;flex-direction:column;gap:12px}" +
          ".lvs-btn{height:52px;border:0;border-radius:6px;letter-spacing:.15em;font-size:13px;cursor:pointer;background:#111;color:#fff}" +
          ".lvs-btn--alt{background:#fff;color:#111;border:1px solid #111}" +
          ".lvs-erro{color:#b00020;font-size:13px;margin-top:10px;min-height:1em}";
        document.head.appendChild(st);
      }
      var fundo = document.createElement("div");
      fundo.className = "lvs-fundo";
      fundo.innerHTML =
        '<div class="lvs" role="dialog" aria-modal="true">' +
        '<div class="lvs-topo"><img alt="" /><div><p class="lvs-marca"></p><p class="lvs-titulo"></p>' +
        '<div class="lvs-preco"><span data-p></span><s data-a></s></div></div>' +
        '<button type="button" class="lvs-x" aria-label="Fechar">×</button></div>' +
        '<div class="lvs-corpo"><p class="lvs-rot"></p><div class="lvs-ops"></div><div class="lvs-erro"></div></div>' +
        '<div class="lvs-acoes"><button type="button" class="lvs-btn" data-sacola>ADICIONAR AO CARRINHO</button></div></div>';
      var img = fundo.querySelector(".lvs-topo img");
      if (p.imagem) img.src = p.imagem; else img.style.display = "none";
      fundo.querySelector(".lvs-marca").textContent = L.nome || "";
      fundo.querySelector(".lvs-titulo").textContent = p.titulo;
      var escolhida = null;
      function atualizarPreco() {
        var preco = escolhida && escolhida.preco_centavos != null ? escolhida.preco_centavos : p.preco;
        fundo.querySelector("[data-p]").textContent = brl(preco);
        fundo.querySelector("[data-a]").textContent = p.precoAntigo && p.precoAntigo > preco ? brl(p.precoAntigo) : "";
      }
      var rot = fundo.querySelector(".lvs-rot");
      rot.textContent = rotulo + ": selecione";
      var ops = fundo.querySelector(".lvs-ops");
      vs.forEach(function (v) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "lvs-op";
        b.textContent = v.titulo;
        b.addEventListener("click", function () {
          escolhida = v;
          each(ops, ".lvs-op", function (o) { o.classList.remove("on"); });
          b.classList.add("on");
          rot.textContent = rotulo + ": " + v.titulo;
          fundo.querySelector(".lvs-erro").textContent = "";
          atualizarPreco();
        });
        ops.appendChild(b);
      });
      atualizarPreco();
      function fechar() { fundo.remove(); document.documentElement.style.overflow = ""; }
      function confirmar() {
        if (!escolhida) {
          fundo.querySelector(".lvs-erro").textContent = "Escolha " + (ehLetra ? "a letra" : "o tamanho") + " para continuar.";
          return;
        }
        fechar();
        Carrinho.adicionar({
          id: p.id,
          varianteId: escolhida.id,
          titulo: p.titulo + " — " + rotulo + ": " + escolhida.titulo,
          preco: escolhida.preco_centavos != null ? escolhida.preco_centavos : p.preco,
          imagem: p.imagem,
          esgotado: p.esgotado,
        }, 1);
      }
      fundo.querySelector(".lvs-x").addEventListener("click", function (e) { e.stopPropagation(); fechar(); });
      fundo.querySelector(".lvs").addEventListener("click", function (e) { e.stopPropagation(); });
      fundo.addEventListener("click", function (e) { if (e.target === fundo) fechar(); });
      fundo.querySelector("[data-sacola]").addEventListener("click", function (e) { e.stopPropagation(); confirmar(); });
      document.documentElement.style.overflow = "hidden";
      document.body.appendChild(fundo);
    }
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
      var chaveItem = p.id + (p.varianteId ? ":" + p.varianteId : "");
      var existente = itens.filter(function (i) {
        return (i.chave || i.id) === chaveItem;
      })[0];
      if (existente) existente.quantidade += qtd || 1;
      else
        itens.push({
          id: p.id,
          varianteId: p.varianteId || null,
          chave: chaveItem,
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
        return (i.chave || i.id) === id;
      })[0];
      if (!item) return;
      item.quantidade += delta;
      if (item.quantidade < 1)
        itens = itens.filter(function (i) {
          return (i.chave || i.id) !== id;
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

      estilos();

      if (!itens.length) {
        alvo.innerHTML =
          '<div class="lc-vazio"><p>Sua sacola de compras está vazia</p></div>';
        return;
      }

      alvo.innerHTML =
        '<div class="lc-linhas" data-lc-itens></div>' +
        '<div class="lc-rodape drawer__footer">' +
        '<div class="lc-bump" data-lc-bump></div>' +
        '<div class="lc-cupom"><span>⌑&nbsp; Cupom</span><b>Alterar ›</b></div>' +
        '<div class="lc-total"><span>Total</span><span data-total class="lc-total__valor"></span></div>' +
        '<p class="lc-parcela"></p>' +
        '<button type="button" class="lc-finalizar">GARANTIR MEU PEDIDO</button>' +
        '<div class="lc-msg"></div></div>';

      var lista = alvo.querySelector("[data-lc-itens]");
      itens.forEach(function (i) {
        var el = document.createElement("div");
        el.className = "lc-item";
        el.innerHTML =
          '<div class="lc-item__foto"><img src="' + (i.imagem || "") + '" alt="" /></div>' +
          '<div class="lc-item__info">' +
          '<span class="lc-item__titulo"></span>' +
          '<div class="lc-item__linha">' +
          '<div class="lc-qty">' +
          '<button type="button" data-menos aria-label="Diminuir">−</button>' +
          '<span class="lc-qty__valor">' + i.quantidade + "</span>" +
          '<button type="button" data-mais aria-label="Aumentar">+</button>' +
          "</div>" +
          '<span class="lc-item__preco">' + brl(i.preco * i.quantidade) + "</span>" +
          "</div></div>";
        el.querySelector(".lc-item__titulo").textContent = i.titulo;
        el.querySelector("[data-menos]").addEventListener("click", function () {
          alterar(i.chave || i.id, -1);
        });
        el.querySelector("[data-mais]").addEventListener("click", function () {
          alterar(i.chave || i.id, 1);
        });
        lista.appendChild(el);
      });

      alvo.querySelector("[data-total]").textContent = brl(total());
      alvo.querySelector(".lc-parcela").textContent = "ou 10x de " + brl(Math.round(total() / 10)) + " sem juros";
      renderBump(alvo.querySelector("[data-lc-bump]"));
      alvo.querySelector(".lc-finalizar").addEventListener("click", finalizar);
    }

    function renderBump(alvo) {
      if (!alvo) return;
      var bump = (L.produtos || []).filter(function (p) {
        if (!p || p.esgotado) return false;
        return !itens.some(function (i) { return i.id === p.id; });
      })[0];
      if (!bump) {
        alvo.style.display = "none";
        return;
      }
      alvo.innerHTML =
        '<img class="lc-bump__foto" alt="" />' +
        '<div class="lc-bump__info"><span class="lc-bump__titulo"></span><b class="lc-bump__preco"></b></div>' +
        '<button type="button" class="lc-bump__botao">LEVAR JUNTO</button>';
      var img = alvo.querySelector(".lc-bump__foto");
      if (bump.imagem) img.src = bump.imagem; else img.style.visibility = "hidden";
      img.alt = bump.titulo || "Produto sugerido";
      alvo.querySelector(".lc-bump__titulo").textContent = bump.titulo;
      alvo.querySelector(".lc-bump__preco").textContent = brl(bump.preco);
      alvo.querySelector(".lc-bump__botao").addEventListener("click", function () {
        var variantes = variantesValidas(bump);
        if (variantes.length) {
          abrirProdutoDrawer(bump);
          return;
        }
        adicionar(bump, 1);
      });
    }

    function estilos() {
      if (document.getElementById("lojora-cart-css")) return;
      var s = document.createElement("style");
      s.id = "lojora-cart-css";
      s.textContent =
        "#mini-cart .lc-vazio{padding:40px 20px;text-align:center;font-size:14px;color:#111}" +
        "#mini-cart .lc-linhas{flex:1;overflow:auto;padding:0 12px 6px}" +
        "#mini-cart .lc-item{display:flex;gap:16px;padding:18px 0;border-bottom:1px solid #ececec;align-items:flex-start}" +
        "#mini-cart .lc-item__foto{width:72px;min-width:72px;height:92px;background:#f6f6f6;overflow:hidden}" +
        "#mini-cart .lc-item__foto img{width:100%;height:100%;object-fit:cover;display:block}" +
        "#mini-cart .lc-item__info{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}" +
        "#mini-cart .lc-item__titulo{font-family:Montserrat,sans-serif;font-size:13px;font-weight:700;color:#111;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
        "#mini-cart .lc-item__linha{display:flex;align-items:center;justify-content:space-between;gap:12px}" +
        "#mini-cart .lc-qty{display:flex;align-items:center;border:1px solid #dcdcdc;height:34px}" +
        "#mini-cart .lc-qty button{width:34px;height:32px;border:0;background:#fff;font-size:15px;line-height:1;color:#111;cursor:pointer}" +
        "#mini-cart .lc-qty__valor{min-width:28px;text-align:center;font-size:13px;font-weight:600;color:#111}" +
        "#mini-cart .lc-item__preco{font-family:Montserrat,sans-serif;font-size:14px;font-weight:700;color:var(--accent,#111);white-space:nowrap}" +
        "#mini-cart .lc-rodape{border-top:1px solid #e6e6e6;padding:0 12px 14px;display:grid;gap:0;background:#fff}" +
        "#mini-cart .lc-bump{display:grid;grid-template-columns:76px 1fr auto;align-items:center;gap:14px;padding:16px 10px;border-bottom:1px solid #e5e5e5}" +
        "#mini-cart .lc-bump__foto{width:58px;height:58px;object-fit:contain;background:#f6f6f6}.lc-bump__info{min-width:0}.lc-bump__titulo{display:block;font-size:13px;line-height:1.25;margin-bottom:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
        "#mini-cart .lc-bump__preco{font-size:14px;color:#111}.lc-bump__botao{height:38px;padding:0 12px;border:1px solid #111!important;border-radius:5px!important;background:#fff!important;color:#111!important;font-size:10px!important;font-weight:700!important;letter-spacing:.1em!important}" +
        "#mini-cart .lc-cupom{height:40px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #ddd;font-size:12px}.lc-cupom b{font-weight:600}" +
        "#mini-cart .lc-total{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:2px}" +
        "#mini-cart .lc-total{padding-top:8px}#mini-cart .lc-total span:first-child{font-family:Montserrat,sans-serif;font-size:18px;font-weight:500;color:#111}" +
        "#mini-cart .lc-total__valor{font-family:Montserrat,sans-serif;font-size:18px;font-weight:700;color:var(--accent,#d4145a)}" +
        "#mini-cart .lc-parcela{font-size:11px;color:#888;margin:0 0 9px}" +
        "#mini-cart .lc-finalizar{width:100%;height:50px;border:0;background:#000;color:#fff;font-family:Montserrat,sans-serif;font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;text-align:center}" +
        "#mini-cart .lc-finalizar[disabled]{opacity:.6;cursor:default}" +
        "#mini-cart .lc-msg{font-size:11px;color:#666;text-align:center;letter-spacing:.04em}";
      document.head.appendChild(s);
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
      abrirCheckout();
    }

    function abrirCheckout() {
      estilosCompra();
      var fundo = document.createElement("div");
      fundo.className = "lco-fundo";
      fundo.innerHTML =
        '<div class="lco"><section class="lco-box" role="dialog" aria-modal="true" aria-label="Seus dados">' +
        '<button type="button" class="lco-x" aria-label="Fechar">×</button><h2 class="lco-titulo">Finalize seu pedido</h2>' +
        '<p class="lco-sub">Preencha seus dados para continuar pelo WhatsApp.</p><form class="lco-form">' +
        '<label>Nome completo<input name="nome" maxlength="120" autocomplete="name" required /></label>' +
        '<label>WhatsApp<input name="telefone" maxlength="40" inputmode="tel" autocomplete="tel" required /></label>' +
        '<label>E-mail (opcional)<input name="email" maxlength="160" type="email" autocomplete="email" /></label>' +
        '<label>Forma de pagamento<select name="pagamento"><option value="pix">Pix</option><option value="cartao">Cartão de crédito</option><option value="boleto">Boleto</option><option value="whatsapp">Combinar no WhatsApp</option></select></label>' +
        '<label>Observação (opcional)<textarea name="observacao" maxlength="500"></textarea></label>' +
        '<div class="lco-total"><span>Total</span><span>' + brl(total()) + '</span></div>' +
        '<button type="submit" class="lco-final">FINALIZAR COMPRA</button><div class="lco-msg" aria-live="polite"></div>' +
        '</form></section></div>';
      function fechar() {
        fundo.classList.remove("aberto");
        window.setTimeout(function () { fundo.remove(); }, 220);
      }
      fundo.querySelector(".lco-x").addEventListener("click", fechar);
      fundo.querySelector(".lco").addEventListener("click", function (e) { if (e.target === fundo.querySelector(".lco")) fechar(); });
      fundo.querySelector(".lco-form").addEventListener("submit", function (e) {
        e.preventDefault();
        registrarPedido(fundo);
      });
      document.body.appendChild(fundo);
      window.requestAnimationFrame(function () { fundo.classList.add("aberto"); });
    }

    function registrarPedido(fundo) {
      var form = fundo.querySelector(".lco-form");
      var msg = fundo.querySelector(".lco-msg");
      var botao = fundo.querySelector(".lco-final");
      var nome = form.elements.nome.value.trim();
      var telefone = form.elements.telefone.value.trim();
      var email = form.elements.email.value.trim();
      var observacao = form.elements.observacao.value.trim();
      if (nome.length < 2) { msg.textContent = "Informe seu nome."; return; }
      if (telefone.replace(/\D/g, "").length < 10) { msg.textContent = "Informe um WhatsApp válido com DDD."; return; }
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { msg.textContent = "Informe um e-mail válido."; return; }
      botao.disabled = true;
      msg.textContent = "Registrando seu pedido...";

      fetch("/api/public/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: L.slug,
          cliente_nome: nome,
          cliente_telefone: telefone,
          cliente_email: email || null,
          observacao: observacao || null,
          forma_pagamento: form.elements.pagamento.value,
          itens: itens.map(function (i) {
            var vid = i.varianteId || (i.chave && i.chave.indexOf(":") > 0 ? i.chave.split(":")[1] : null);
            return vid ? { id: i.id, variante_id: vid, quantidade: i.quantidade } : { id: i.id, quantidade: i.quantidade };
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
          if (data.whatsappUrl) window.location.href = data.whatsappUrl;
          else {
            msg.textContent = "Pedido " + numero + " registrado com sucesso.";
            botao.textContent = "PEDIDO REGISTRADO";
          }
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

  function varrerMarcaGlobal() {
    // Nenhum texto visível pode manter a marca de referência.
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    var nos = [];
    var n;
    while ((n = walker.nextNode())) nos.push(n);
    nos.forEach(function (textNode) {
      var parent = textNode.parentElement;
      if (!parent || parent.closest("script, style")) return;
      if (!/karina|lojora/i.test(textNode.nodeValue || "")) return;
      textNode.nodeValue = textNode.nodeValue
        .replace(/karina\s+pratas(\s+comercio\s+de\s+joias\s+ltda)?/gi, L.nome)
        .replace(/karina/gi, L.nome)
        .replace(/lojora/gi, L.nome);
    });
    // JSON-LD e metadados não podem apontar para o domínio de referência.
    each(document, 'script[type="application/ld+json"]', function (sc) {
      if (/karina/i.test(sc.textContent || "")) {
        sc.textContent = (sc.textContent || "")
          .replace(/https?:\/\/(www\.)?karinapratas\.com\.br/gi, window.location.origin + "/loja/" + encodeURIComponent(L.slug));
      }
    });
    // Selos/badges que embutem o domínio de referência na query string
    each(document, 'a[href*="karina"]', function (a) {
      var h = a.getAttribute("href") || "";
      if (h.indexOf("transparencyreport.google.com") !== -1 || h.indexOf("safe-browsing") !== -1) {
        var li = a.closest("li, div, span");
        if (li) li.remove(); else a.remove();
      } else {
        a.setAttribute("href", "/loja/" + encodeURIComponent(L.slug));
      }
    });
    each(document, 'meta[content*="karina"]', function (m) {
      m.setAttribute("content", m.getAttribute("content").replace(/https?:\/\/(www\.)?karinapratas\.com\.br/gi, window.location.origin + "/loja/" + encodeURIComponent(L.slug)));
    });
  }

  /* =====================================================================
   * Isolamento absoluto de navegação: nada pode sair de /loja/{slug}
   * ===================================================================== */
  var HOME = "/loja/" + encodeURIComponent(L.slug);

  function normalizarContato(v) {
    var s = String(v || "").trim();
    if (!s) return "";
    if (/^mailto:/i.test(s)) return "mailto:" + s.slice(7).trim().toLowerCase();
    if (/^tel:/i.test(s)) return "tel:" + s.slice(4).replace(/[^\d+]/g, "");
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return "mailto:" + s.toLowerCase();
    if (/^\+?[\d\s().-]{8,}$/.test(s)) return "tel:" + s.replace(/[^\d+]/g, "");
    if (/^https?:\/\//i.test(s)) {
      try {
        var u = new URL(s);
        return u.origin.toLowerCase() + u.pathname.replace(/\/+$/, "") + u.search;
      } catch (e) {
        return "";
      }
    }
    return "";
  }

  /** Conjunto explícito de destinos configurados pelo tenant atual. */
  var CONTATOS = (function () {
    var lista = [];
    function add(v) {
      var n = normalizarContato(v);
      if (n && lista.indexOf(n) === -1) lista.push(n);
    }
    var redes = L.redes || {};
    Object.keys(redes).forEach(function (k) {
      add(redes[k]);
    });
    var c = L.contato || {};
    Object.keys(c).forEach(function (k) {
      if (typeof c[k] === "string") add(c[k]);
    });
    add(L.instagram);
    add(L.facebook);
    if (L.whatsapp) add("https://wa.me/" + L.whatsapp);
    return lista;
  })();

  function contatoConfigurado(valor) {
    var n = normalizarContato(valor);
    return !!n && CONTATOS.indexOf(n) !== -1;
  }

  /**
   * Retorna a URL permitida (tenant-scoped) ou null quando o destino deve ser
   * neutralizado (javascript:, contato/externo não configurado).
   */
  function urlPermitida(valor) {
    if (!valor) return HOME;
    var bruto = String(valor).trim();
    if (/^javascript:/i.test(bruto)) return null;
    if (/^(mailto:|tel:)/i.test(bruto)) return contatoConfigurado(bruto) ? bruto : null;
    if (bruto.charAt(0) === "#") return HOME + bruto;
    var url;
    try {
      url = new URL(bruto, window.location.origin);
    } catch (e) {
      return HOME;
    }
    if (url.origin !== window.location.origin) {
      return contatoConfigurado(url.href) ? url.href : HOME;
    }
    var caminho = url.pathname.replace(/\/+$/, "");
    // Categorias do template (/collections/aneis.html) viram filtro da vitrine.
    var mCol = caminho.match(/\/collections\/([^/]+?)(?:\.html)?$/i);
    if (mCol) {
      return mCol[1].toLowerCase() === "all" ? HOME : HOME + "?categoria=" + encodeURIComponent(mCol[1]);
    }
    if (caminho === HOME) return HOME + url.search + url.hash;
    if (caminho.indexOf(HOME + "/produto/") === 0) return caminho + url.search + url.hash;
    return HOME;
  }

  var BANNER_PADRAO = "/banners/banner-padrao.jpg";

  var MODO_VAZIO = false;

  function limparMidiaExterna(raiz) {
    if (!MODO_VAZIO || !raiz || raiz.nodeType !== 1) return;
    var alvos = raiz.matches && raiz.matches("img, source") ? [raiz] : [];
    alvos = alvos.concat(Array.prototype.slice.call(raiz.querySelectorAll("img, source")));
    alvos.forEach(function (el) {
      var refs = [el.currentSrc || "", el.getAttribute("src") || "", el.getAttribute("srcset") || ""];
      var externo = refs.some(function (ref) {
        return String(ref)
          .split(",")
          .some(function (parte) {
            var u = parte.trim().split(/\s+/)[0];
            if (!u || /^data:/i.test(u)) return false;
            try {
              return new URL(u, window.location.href).origin !== window.location.origin;
            } catch (e) {
              return false;
            }
          });
      });
      if (externo) (el.closest("picture") || el).remove();
    });
  }

  var ATTRS = ["href", "action", "data-url", "data-href"];

  function sanitizarElemento(el) {
    if (!el || el.nodeType !== 1) return;
    ATTRS.forEach(function (attr) {
      if (!el.hasAttribute || !el.hasAttribute(attr)) return;
      var atual = el.getAttribute(attr);
      var novo = urlPermitida(atual);
      if (novo === null) {
        el.removeAttribute(attr);
        el.setAttribute("data-lojora-bloqueado", "");
        el.removeAttribute("target");
        return;
      }
      if (novo !== atual) el.setAttribute(attr, novo);
      if (novo.charAt(0) === "/" || novo.charAt(0) === "#") el.removeAttribute("target");
    });
  }

  function sanitizarArvore(raiz) {
    if (!raiz || raiz.nodeType !== 1) return;
    sanitizarElemento(raiz);
    each(raiz, "a[href], form[action], [data-url], [data-href]", sanitizarElemento);
  }

  function corrigirLinksHome() {
    sanitizarArvore(document.documentElement);
    // Assets herdados que carregam identidade da loja de referência.
    each(document, 'link[href*="karina"], script[src*="karina"]', function (el) {
      el.remove();
    });

    each(document, ".header__logo-link .visually-hidden", function (el) {
      el.textContent = L.nome + " ";
    });

    var obs = new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        if (m.type === "attributes") sanitizarElemento(m.target);
        Array.prototype.forEach.call(m.addedNodes || [], function (n) {
          sanitizarArvore(n);
          limparMidiaExterna(n);
        });
      });
    });
    obs.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ATTRS,
    });

    document.addEventListener(
      "click",
      function (e) {
        var a = e.target && e.target.closest && e.target.closest("a[href]");
        if (!a) return;
        // Gatilhos do próprio tema (carrinho, buscas, drawers) seguem funcionando.
        if (a.hasAttribute("aria-controls") || a.getAttribute("is") === "toggle-link") return;
        var destino = urlPermitida(a.getAttribute("href"));
        if (destino === null) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (/^(mailto:|tel:)/i.test(destino)) return;
        // Âncora dentro da própria vitrine: deixa o tema tratar (drawers, abas).
        if (destino.indexOf(HOME + "#") === 0) return;
        var atualCompleta;
        try {
          atualCompleta = new URL(destino, window.location.origin).href;
        } catch (err) {
          atualCompleta = window.location.origin + HOME;
        }
        var ehExterno = new URL(atualCompleta).origin !== window.location.origin;
        if (ehExterno) return;
        e.preventDefault();
        e.stopPropagation();
        if (atualCompleta !== window.location.href) window.location.assign(atualCompleta);
      },
      true,
    );

    document.addEventListener(
      "submit",
      function (e) {
        var f = e.target;
        if (!f || f.tagName !== "FORM") return;
        var destino = urlPermitida(f.getAttribute("action"));
        if (destino === HOME) {
          e.preventDefault();
          e.stopPropagation();
        }
      },
      true,
    );
  }

  /* =====================================================================
   * Hidratação das seções canônicas (tenant_sections) sobre o template global.
   * Nada é recriado: cada seção do /index.html recebe o conteúdo real da loja
   * ou é ocultada quando a loja não tem aquele conteúdo.
   * ===================================================================== */

  var SEC = {
    hero: '[id$="__slideshow"]',
    categories: '[id*="menu_bolinhas"]',
    collectionList: '[id*="926c7098"]',
    new: '[id*="featured_collections_qGJPhA"]',
    featured: '[id*="featured_collections_P7aYKC"]',
    bestsellers: '[id*="featured_collections_yVgQL3"]',
    editorial: '[id*="banner_q9mxqw"]',
    inspiration: '[id*="shopablee_video"]',
    newsletter: '[id*="newsletter_new"]',
  };

  function dadosSecao(kind) {
    var arr = L.secoes || [];
    for (var i = 0; i < arr.length; i++) {
      if (arr[i] && arr[i].kind === kind) return arr[i].enabled ? arr[i].data || {} : null;
    }
    return null;
  }
  function ocultar(el) {
    if (el) el.style.display = "none";
  }
  function texto(el, v) {
    if (el && v) el.textContent = v;
  }
  function trocarImagem(img, url, alt) {
    if (!img || !url) return;
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    img.src = url;
    if (alt) img.alt = alt;
  }
  function linkLoja(href) {
    var home = "/loja/" + encodeURIComponent(L.slug);
    if (!href) return home;
    if (/^https?:|^mailto:|^tel:/i.test(href)) return href;
    var h = String(href).replace(/^\//, "");
    if (h.indexOf("categoria/") === 0) return home + "?categoria=" + encodeURIComponent(h.slice(10));
    if (h.indexOf("colecao/") === 0) return home + "?colecao=" + encodeURIComponent(h.slice(8));
    return home;
  }
  /** Ajusta a quantidade de itens repetidos do template para a quantidade real. */
  function ajustarItens(root, sel, n) {
    if (!root) return [];
    var itens = Array.prototype.slice.call(root.querySelectorAll(sel));
    if (!itens.length) return [];
    while (itens.length < n) {
      var ultimo = itens[itens.length - 1];
      var clone = ultimo.cloneNode(true);
      ultimo.parentNode.appendChild(clone);
      itens.push(clone);
    }
    for (var i = n; i < itens.length; i++) itens[i].remove();
    return itens.slice(0, n);
  }

  function aplicarTema() {
    var t = L.tema || {};
    var raiz = document.documentElement;
    function hexRgb(hex) {
      var m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || ""));
      return m ? parseInt(m[1], 16) + ", " + parseInt(m[2], 16) + ", " + parseInt(m[3], 16) : null;
    }
    var mapa = {
      primary: ["--primary-button-background", "--accent"],
      foreground: ["--text-color", "--heading-color"],
      background: ["--background", "--section-background"],
      primaryForeground: ["--primary-button-text-color"],
    };
    Object.keys(mapa).forEach(function (chave) {
      var rgb = hexRgb(t[chave]);
      if (!rgb) return;
      mapa[chave].forEach(function (v) {
        raiz.style.setProperty(v, rgb);
      });
    });
    if (t.headingFont) raiz.style.setProperty("--heading-font-family", '"' + t.headingFont + '", serif');
    if (t.bodyFont) raiz.style.setProperty("--text-font-family", '"' + t.bodyFont + '", sans-serif');
  }

  function aplicarHero() {
    var bloco = document.querySelector(SEC.hero);
    if (!bloco) return;
    var d = dadosSecao("hero") || {};
    // Sem banner próprio, a loja usa o banner genérico da Lojora.
    var imagem = d.image || L.heroImagem || BANNER_PADRAO;
    var slides = ajustarItens(bloco, "slide-show-item, .slideshow__slide", 1);
    slides.forEach(function (slide) {
      each(slide, "img", function (img) {
        trocarImagem(img, imagem, d.title || L.nome);
      });
      each(slide, "a[href]", function (a) {
        a.setAttribute("href", linkLoja(d.cta && d.cta.href));
        a.removeAttribute("target");
      });
    });
    texto(bloco.querySelector(".slideshow__title, .prose h2, h2"), d.title || L.heroTitulo);
    texto(bloco.querySelector(".slideshow__subheading, .prose p, p"), d.subtitle || L.heroSubtitulo);
    each(bloco, ".button, .slideshow__button", function (b) {
      if (d.cta && d.cta.label) b.textContent = d.cta.label;
    });
  }

  function aplicarCategorias() {
    var lista = document.querySelector(SEC.collectionList);
    if (lista) {
      texto(lista.querySelector(".list-collections__left-label-title"), L.nome);
      texto(lista.querySelector(".list-collections__left-label-sub"), "Compre por categoria");
    }
    // As categorias exibidas são SOMENTE as cadastradas pelo lojista no painel.
    // Mantemos a mesma estrutura do card do template (clonando o primeiro)
    // e removemos todas as categorias padrão do template.
    if (document.documentElement.getAttribute("data-lojora-cats") === "1") return;
    document.documentElement.setAttribute("data-lojora-cats", "1");
    var cats = (L.categorias || []).filter(function (c) { return c && c.slug && c.nome; });
    var CONT = '#compact-desktop-menu, .header__linklist, .mobile-nav-categorias, [id*="menu_bolinhas"], .list-collections, .mobile-nav';
    var ITEM = '.compact-desktop-menu__item, .header__linklist-item, .mobile-nav-categoria__card, [class*="circle-item"], .list-collections__item, .mobile-nav__item';
    var grupos = [];
    each(document, CONT, function (cont) {
      each(cont, 'a[href*="collections/"]', function (a) {
        var href = a.getAttribute("href") || "";
        if (/collections\/(sale|all)\b/.test(href)) return;
        var item = a.closest(ITEM) || a;
        if (!cont.contains(item)) item = a;
        var g = grupos.find(function (x) { return x.pai === item.parentNode; });
        if (!g) { g = { pai: item.parentNode, itens: [] }; grupos.push(g); }
        if (g.itens.indexOf(item) < 0) g.itens.push(item);
      });
    });
    grupos.forEach(function (g) {
      var modelo = g.itens[0];
      var ancora = g.itens[g.itens.length - 1].nextSibling;
      cats.forEach(function (c) {
        var el = modelo.cloneNode(true);
        var a = el.matches("a") ? el : el.querySelector('a[href*="collections/"]');
        if (a) a.setAttribute("href", "/collections/" + c.slug);
        el.removeAttribute("id");
        if (el.hasAttribute("data-item-title")) el.setAttribute("data-item-title", c.nome);
        var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        var n, primeiro = true;
        while ((n = walker.nextNode())) {
          if (!n.nodeValue.trim()) continue;
          n.nodeValue = primeiro ? c.nome : "";
          primeiro = false;
        }
        each(el, "img", function (img) {
          if (c.imagem) {
            img.removeAttribute("srcset");
            img.setAttribute("src", c.imagem);
            img.setAttribute("alt", c.nome);
          } else {
            img.style.visibility = "hidden";
          }
        });
        g.pai.insertBefore(el, ancora);
      });
      g.itens.forEach(function (i) { i.remove(); });
    });
    if (!cats.length) {
      each(document, '[id*="menu_bolinhas"], .list-collections, .mobile-nav-categorias', function (s) {
        var sec = s.closest(".shopify-section") || s;
        sec.style.display = "none";
      });
    }
  }

  function preencherListaProdutos(lista, produtos) {
    var cards = Array.prototype.slice.call(lista.querySelectorAll("product-item"));
    if (!cards.length) return;
    lista.setAttribute("data-lojora-secao", "");
    var wrappers = cards.map(function (c) {
      return c.closest("li, .product-list__item") || c;
    });
    while (wrappers.length < produtos.length) {
      var clone = wrappers[wrappers.length - 1].cloneNode(true);
      wrappers[wrappers.length - 1].parentNode.appendChild(clone);
      wrappers.push(clone);
    }
    for (var i = produtos.length; i < wrappers.length; i++) wrappers[i].remove();
    wrappers.slice(0, produtos.length).forEach(function (w, idx) {
      var card = w.matches("product-item") ? w : w.querySelector("product-item");
      if (card) preencherCard(card, produtos[idx]);
    });
  }

  function aplicarSecaoProdutos(seletor, kind, produtos) {
    var bloco = document.querySelector(seletor);
    if (!bloco) return false;
    var d = dadosSecao(kind);
    // Mantém a seção padrão na página mesmo vazia; aplicarProdutos/estadoVazio
    // cuidam apenas dos cards, sem desmontar o template.
    if (!produtos.length) {
      return true;
    }
    if (d) {
      texto(bloco.querySelector(".section-header__title, .section__title, h2"), d.title);
      texto(bloco.querySelector(".section-header__description, .section__subtitle"), d.subtitle);
    }
    each(bloco, ".product-list", function (lista) {
      preencherListaProdutos(lista, produtos);
    });
    each(bloco, 'a[href*="collections"]', function (a) {
      a.setAttribute("href", linkLoja(d.cta && d.cta.href));
      a.removeAttribute("target");
    });
    return true;
  }

  function aplicarEditorial() {
    var bloco = document.querySelector(SEC.editorial);
    if (!bloco) return;
    var d = dadosSecao("editorial");
    if (!d) return;
    each(bloco, "img", function (img) {
      trocarImagem(img, d.image, d.title || L.nome);
    });
    texto(bloco.querySelector("h2, .banner__title, .prose h2"), d.title);
    texto(bloco.querySelector(".banner__subheading, .prose p, p"), d.subtitle);
    each(bloco, "a[href]", function (a) {
      a.setAttribute("href", linkLoja(d.cta && d.cta.href));
      a.removeAttribute("target");
      if (d.cta && d.cta.label && a.classList.contains("button")) a.textContent = d.cta.label;
    });
  }

  function aplicarInspiracao() {
    var bloco = document.querySelector(SEC.inspiration);
    if (!bloco) return;
    var d = dadosSecao("inspiration");
    var midias = (d && d.images) || [];
    if (!d) return;
    if (!midias.length) return;
    texto(bloco.querySelector(".sv-special-eyebrow"), d.title);
    texto(bloco.querySelector(".sv-special-main"), d.subtitle);
    ajustarItens(bloco, ".sv-item", midias.length).forEach(function (item, i) {
      var m = midias[i];
      var url = typeof m === "string" ? m : m && m.url;
      if (!url) return;
      var ehVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(url);
      var video = item.querySelector("video");
      if (ehVideo && video) {
        each(video, "source", function (s) {
          s.src = url;
        });
        video.setAttribute("src", url);
        if (m && m.poster) video.setAttribute("poster", m.poster);
        if (video.load) video.load();
      } else if (video) {
        var img = document.createElement("img");
        img.src = url;
        img.alt = (m && m.alt) || L.nome;
        img.style.cssText = "width:100%;height:100%;object-fit:cover;display:block";
        video.parentNode.replaceChild(img, video);
      }
      var gatilho = item.querySelector("[data-open-modal]");
      if (gatilho && ehVideo) gatilho.setAttribute("data-video-src", url);
      else if (gatilho) gatilho.remove();
      var card = item.querySelector(".sv-card");
      if (card) card.remove();
    });
  }

  function aplicarNewsletterEBeneficios() {
    var bloco = document.querySelector(SEC.newsletter);
    if (!bloco) return;
    var news = dadosSecao("newsletter");
    if (!news) ocultar(bloco);
    else {
      texto(bloco.querySelector(".newsletter-modern__title"), news.title);
      each(bloco, ".newsletter-modern__input", function (i) {
        if (news.placeholder) i.setAttribute("placeholder", news.placeholder);
      });
      each(bloco, ".newsletter-modern__button", function (b) {
        if (news.cta && news.cta.label) b.textContent = news.cta.label;
      });
      each(bloco, "form", function (f) {
        f.setAttribute("action", "#");
      });
    }
    var beneficios = dadosSecao("benefits");
    var itens = (beneficios && beneficios.items) || [];
    var caixa = bloco.querySelector(".newsletter-modern__benefits");
    if (!beneficios || !itens.length) {
      ocultar(caixa);
      return;
    }
    ajustarItens(caixa, ".newsletter-modern__benefit", itens.length).forEach(function (el, i) {
      var it = itens[i];
      var label = typeof it === "string" ? it : it && (it.title || it.label || it.text);
      if (!label) return;
      var icone = el.querySelector(".newsletter-modern__benefit-icon");
      el.textContent = "";
      if (icone) el.appendChild(icone);
      el.appendChild(document.createTextNode(" " + label));
    });
  }

  function aplicarMenus() {
    var menus = L.menus || {};
    var principal = menus.main || menus.principal;
    if (!principal || !principal.length) {
      // Sem menu personalizado a loja mantém a navegação padrão do template.
      return;
    }
    each(document, ".header__linklist, .mobile-menu__linklist", function (ul) {
      ajustarItens(ul, ".header__linklist-item, li", principal.length).forEach(function (li, i) {
        var item = principal[i];
        var a = li.querySelector("a");
        if (!a) return;
        a.setAttribute("href", linkLoja(item.href));
        a.removeAttribute("target");
        var alvo = a.querySelector("span") || a;
        alvo.textContent = item.label;
      });
    });
  }

  /**
   * A loja mantém o template padrão completo (categorias, seções, rodapé).
   * Apenas a vitrine de produtos fica vazia até o lojista cadastrar itens.
   */
  /** Categoria selecionada via ?categoria= (menu fixo ou categorias da loja). */
  function categoriaAtual() {
    var p = null;
    try {
      p = new URLSearchParams(window.location.search).get("categoria");
    } catch (e) {}
    if (!p) return null;
    var achada = null;
    (L.categorias || []).forEach(function (c) {
      if (c.slug === p) achada = c;
    });
    return {
      slug: p,
      id: achada ? achada.id : null,
      nome: achada ? achada.nome : p.replace(/-/g, " "),
    };
  }

  var CATEGORIA = null;

  function aplicarCategoriaAtual() {
    CATEGORIA = categoriaAtual();
    if (!CATEGORIA) return;
    L.produtos = (L.produtos || []).filter(function (prod) {
      return CATEGORIA.id && prod.categoriaId === CATEGORIA.id;
    });
    var hero = document.querySelector(SEC.hero);
    var faixa = document.createElement("section");
    faixa.setAttribute("data-lojora-categoria", "");
    faixa.style.cssText = "padding:40px 20px;text-align:center";
    faixa.innerHTML =
      '<h1 style="margin:0;font-size:26px;letter-spacing:.06em;text-transform:uppercase"></h1>' +
      '<p data-lojora-cat-vazio style="margin:16px 0 0;opacity:.7"></p>';
    // Usa o rótulo acentuado do menu quando a categoria vem do template.
    var linkMenu = document.querySelector(
      'a[href*="categoria=' + CSS.escape(CATEGORIA.slug) + '"]',
    );
    var rotulo = linkMenu && linkMenu.textContent.trim();
    faixa.querySelector("h1").textContent = rotulo || CATEGORIA.nome;
    faixa.querySelector("p").textContent = L.produtos.length ? "" : "Nenhum produto nesta categoria";
    if (hero && hero.parentNode) hero.parentNode.insertBefore(faixa, hero.nextSibling);
    else {
      var main = document.querySelector("main") || document.body;
      main.insertBefore(faixa, main.firstChild);
    }
  }

  function estadoVazio() {
    if ((L.produtos || []).length) return;
    var grades = document.querySelectorAll(".product-grid, .grid--products, .collection__products");
    for (var i = 0; i < grades.length; i++) {
      var g = grades[i];
      if (g.querySelector("[data-lojora-vazio]")) continue;
      g.innerHTML =
        '<p data-lojora-vazio style="grid-column:1/-1;padding:40px 0;text-align:center;opacity:.7">' + (CATEGORIA ? "Nenhum produto nesta categoria" : "Nenhum produto cadastrado") + '</p>';
    }
  }


  function aplicarRodape() {
    var cfg = L.rodapeConfig || {};
    var footer = document.querySelector("footer.footer");
    if (!footer) return;
    var colunas = cfg.columns || [];
    var blocos = Array.prototype.slice.call(footer.querySelectorAll(".footer__item--links"));
    if (blocos.length) {
      if (!colunas.length) blocos.forEach(ocultar);
      else {
        var usados = ajustarItens(footer.querySelector(".footer__item-list"), ".footer__item--links", colunas.length);
        usados.forEach(function (bloco, i) {
          var col = colunas[i];
          each(bloco, ".footer__item-title", function (t) {
            t.textContent = col.title || "";
          });
          var lista = bloco.querySelector("ul");
          var links = col.links || [];
          if (!lista || !links.length) return;
          ajustarItens(lista, "li", links.length).forEach(function (li, j) {
            var a = li.querySelector("a");
            if (!a) return;
            a.setAttribute("href", linkLoja(links[j].href));
            a.removeAttribute("target");
            a.textContent = links[j].label;
          });
        });
      }
    }
    if (cfg.about) {
      var sobre = footer.querySelector(".footer__item--social-media .footer__item-content p");
      if (sobre) sobre.textContent = cfg.about;
    }
    var redes = L.redes || {};
    each(footer, ".social-media__item", function (li) {
      var a = li.querySelector("a");
      if (!a) return;
      var chave = (li.className.match(/social-media__item--([a-z]+)/i) || [])[1];
      var url = chave && redes[chave.toLowerCase()];
      if (url) a.setAttribute("href", url);
      else li.remove();
    });
  }

  function aplicarSecoes() {
    aplicarTema();
    aplicarHero();
    aplicarCategorias();
    var produtos = L.produtos || [];
    var destaques = produtos.filter(function (p) {
      return p.destaque;
    });
    aplicarSecaoProdutos(SEC.new, "new", produtos.slice(0, 8));
    aplicarSecaoProdutos(SEC.featured, "featured", destaques);
    aplicarSecaoProdutos(SEC.bestsellers, "bestsellers", produtos.slice(0, 8));
    aplicarEditorial();
    aplicarInspiracao();
    aplicarNewsletterEBeneficios();
    aplicarMenus();
    aplicarRodape();
  }

  /**
   * O projeto não usa mais nenhuma imagem hospedada fora da Lojora.
   * Toda imagem do template que não existir localmente vira um bloco neutro,
   * preservando o layout até o lojista subir a própria foto.
   */
  var GENERICAS = [
    "/banners/generico-1.jpg",
    "/banners/generico-2.jpg",
    "/banners/generico-3.jpg",
    "/banners/generico-4.jpg",
    "/banners/generico-5.jpg",
    "/banners/generico-6.jpg",
  ];
  var contadorGenerico = 0;

  function ehLogo(img) {
    return !!(
      img.closest(
        ".header__logo, .header__logo-link, .footer__logo, .footer-logo, .mobile-menu__logo, .drawer__logo",
      ) || img.classList.contains("header__logo-image")
    );
  }

  function aplicarGenerica(img) {
    img.removeAttribute("srcset");
    img.removeAttribute("sizes");
    var picture = img.closest("picture");
    if (picture) each(picture, "source", function (s) { s.remove(); });
    img.src = GENERICAS[contadorGenerico++ % GENERICAS.length];
    img.alt = "";
    img.style.objectFit = "cover";
    img.style.visibility = "visible";
  }

  // Nenhuma foto do espelho original pode aparecer numa loja Lojora:
  // toda mídia herdada do template vira uma foto genérica da plataforma.
  var EDITORIAIS = [
    "/banners/editorial-1.jpg",
    "/banners/editorial-2.jpg",
    "/banners/editorial-3.jpg",
    "/banners/editorial-4.jpg",
  ];

  function trocarMidiaTemplate() {
    function herdada(img) {
      var refs = (img.getAttribute("src") || "") + " " + (img.getAttribute("srcset") || "");
      // Aceita caminhos com ou sem barra inicial ("cdn/shop/..." do espelho
      // e "/cdn/shop/..."), além de qualquer URL externa remanescente.
      return /(^|[\s"'])https?:\/\//i.test(refs) || /(^|[\s"'])\/?cdn\/shop\/|\/_https_\//i.test(refs);
    }
    function ehIcone(img) {
      if (img.closest(".header__icon-list, .header__icon-wrapper, .bottom-menu-mobile, .mobile-menu, .drawer__header, .footer__payment, .payment-list")) return true;
      var src = img.getAttribute("src") || "";
      if (/icon|icone|sacola|logo|bandeira|selo|pagamento/i.test(src)) return true;
      var w = parseInt(img.getAttribute("width") || "0", 10);
      var h = parseInt(img.getAttribute("height") || "0", 10);
      if (w && w <= 60 && h && h <= 60) return true;
      return false;
    }
    // As categorias são fixas do template Karina: imagens nunca são trocadas.
    function ehCategoria(img) {
      return !!img.closest(
        '[id*="menu_bolinhas"], .list-collections, .circle-slider, [class*="circle-icon"], [class*="circle-item"], .mobile-nav-categorias, .mobile-nav-categoria__card',
      );
    }
    function processar(img) {
      if (img.getAttribute("data-lojora-generica") === "1") return;
      // Ícones do template (header, menu fixo, bandeiras) nunca são trocados.
      if (ehIcone(img)) return;
      if (ehCategoria(img)) return;
      if (!herdada(img) || ehLogo(img)) return;

      img.setAttribute("data-lojora-generica", "1");
      if (img.closest('[id$="__slideshow"], slide-show, .slideshow')) {
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        img.src = BANNER_PADRAO;
        img.style.objectFit = "cover";
        img.style.width = "100%";
        return;
      }
      // Cards editoriais ("Criadas para sua rotina") recebem fotos editoriais
      // próprias da plataforma, na ordem em que aparecem no grid.
      var cardEditorial = img.closest(".banner-grid__item");
      if (cardEditorial) {
        var itens = Array.prototype.slice.call(document.querySelectorAll(".banner-grid__item"));
        var idx = itens.indexOf(cardEditorial);
        img.removeAttribute("srcset");
        img.removeAttribute("sizes");
        var pic = img.closest("picture");
        if (pic) each(pic, "source", function (s) { s.remove(); });
        img.src = EDITORIAIS[(idx >= 0 ? idx : 0) % EDITORIAIS.length];
        img.style.objectFit = "cover";
        img.style.visibility = "visible";
        return;
      }
      aplicarGenerica(img);
    }

    // Somente a grade editorial herdada do espelho. As categorias e demais
    // seções permanecem exatamente como no template original.
    var gradeEditorial = document.querySelector(SEC.editorial);
    if (gradeEditorial) {
      Array.prototype.forEach.call(gradeEditorial.querySelectorAll(".banner-grid__item"), function (item, idx) {
        each(item, "img", function (img) {
          img.setAttribute("data-lojora-generica", "1");
          img.removeAttribute("srcset");
          img.removeAttribute("sizes");
          var picture = img.closest("picture");
          if (picture) each(picture, "source", function (source) { source.remove(); });
          img.src = EDITORIAIS[idx % EDITORIAIS.length];
          img.alt = "";
        });
      });
    }

    each(document, "img", processar);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === "IMG") processar(n);
          else each(n, "img", processar);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function neutralizarImagensQuebradas() {

    function tratar(img) {
      if (img.getAttribute("data-lojora-placeholder") === "1") return;
      img.setAttribute("data-lojora-placeholder", "1");
      img.removeAttribute("srcset");
      img.alt = "";
      if (ehLogo(img)) return;
      // O banner do topo nunca some: recebe o banner genérico da Lojora.
      if (img.closest('[id$="__slideshow"], slide-show, .slideshow')) {
        img.removeAttribute("sizes");
        img.src = BANNER_PADRAO;
        img.style.objectFit = "cover";
        img.style.width = "100%";
        return;
      }
      // Demais mídias do template recebem uma foto genérica da Lojora,
      // preservando o layout até o lojista subir as próprias imagens.
      aplicarGenerica(img);
    }

    function ligar(img) {
      if (img.complete && img.naturalWidth === 0 && img.currentSrc) tratar(img);
      img.addEventListener("error", function () {
        tratar(img);
      });
    }
    each(document, "img", ligar);
    new MutationObserver(function (muts) {
      muts.forEach(function (m) {
        Array.prototype.forEach.call(m.addedNodes, function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === "IMG") ligar(n);
          else each(n, "img", ligar);
        });
      });
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  function run() {
    neutralizarImagensQuebradas();
    trocarMidiaTemplate();

    try {
      each(document, "#shopify-section-barra-topo-vision", function (timer) { timer.remove(); });
      corrigirLinksHome();
      varrerMarcaGlobal();
      aplicarMarca();
      aplicarBanners();
      if (L.produto) aplicarPaginaProduto();
      else {
        aplicarCategoriaAtual();
        aplicarSecoes();
        aplicarProdutos();
        estadoVazio();
      }
      botaoWhatsapp();
      Carrinho.iniciar();

    } catch (e) {
      console.error("tenant-runtime", e);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
