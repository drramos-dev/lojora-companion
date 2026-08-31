
    (function() {
      var preconnectOrigins = ["https://cdn.shopify.com","https://extensions.shopifycdn.com"];
      var scripts = ["/cdn/shopifycloud/checkout-web/assets/c1/polyfills-legacy.IaGeyDRJ.js","/cdn/shopifycloud/checkout-web/assets/c1/app-legacy.tCYX6swx.js","/cdn/shopifycloud/checkout-web/assets/c1/esnext-vendor-legacy.ChcMFznQ.js","/cdn/shopifycloud/checkout-web/assets/c1/context-browser-legacy.8k1eWbKQ.js","/cdn/shopifycloud/checkout-web/assets/c1/checkout-policy-legacy.D23XYfBB.js","/cdn/shopifycloud/checkout-web/assets/c1/proposal-delegated-payment-instrument-legacy.DgBcIhY3.js","/cdn/shopifycloud/checkout-web/assets/c1/helpers-setAddressErrors-legacy.B6bd0WDj.js","/cdn/shopifycloud/checkout-web/assets/c1/shop-pay-normalizeBuyerDetails-legacy.B4y5MYX7.js","/cdn/shopifycloud/checkout-web/assets/c1/addresses-is-address-empty-legacy.Cg58O6J2.js","/cdn/shopifycloud/checkout-web/assets/c1/receipt-mapper-load-recovery-legacy.Bttp8fuh.js","/cdn/shopifycloud/checkout-web/assets/c1/receipt-eager-mappers-legacy.BIGo8TtA.js","/cdn/shopifycloud/checkout-web/assets/c1/sections-shared-legacy.hF_YJWZ6.js","/cdn/shopifycloud/checkout-web/assets/c1/consent-manager-shared-legacy.deETwl44.js","/cdn/shopifycloud/checkout-web/assets/c1/error-logger-report-graphql-error-legacy.DXHsc6Tg.js","/cdn/shopifycloud/checkout-web/assets/c1/utilities-shopCashMoney-legacy.BDeiiqRH.js","/cdn/shopifycloud/checkout-web/assets/c1/graphql-PaymentSessionMutation-legacy.CXPHYtR6.js","/cdn/shopifycloud/checkout-web/assets/c1/amazon-pay-useAmazonPayPaymentLine-legacy.vmVPkTaU.js","/cdn/shopifycloud/checkout-web/assets/c1/hydrate-legacy.B9FodLgD.js","/cdn/shopifycloud/checkout-web/assets/c1/shop-pay-installments-monorail-legacy.DtpGc_nU.js","/cdn/shopifycloud/checkout-web/assets/c1/locale-pt-BR-legacy.DZ2srmTR.js","/cdn/shopifycloud/checkout-web/assets/c1/OnePage-legacy.Cfx1istE.js","/cdn/shopifycloud/checkout-web/assets/c1/components-DeliveryTransition-legacy.BFiY7B0W.js","/cdn/shopifycloud/checkout-web/assets/c1/useShopPayButtonClassName-legacy.CDfjc51h.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useUnauthenticatedErrorModal-legacy.Djz8jQVx.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useShopPayNewSignupLoginExperiment-legacy.C2Bb34cm.js","/cdn/shopifycloud/checkout-web/assets/c1/crypto-constants-legacy.Cl2JMAwv.js","/cdn/shopifycloud/checkout-web/assets/c1/ChangeCompanyLocationLink-legacy.B7f4SYOS.js","/cdn/shopifycloud/checkout-web/assets/c1/BillingAddressForm-legacy.BtUn-m8h.js","/cdn/shopifycloud/checkout-web/assets/c1/PhoneField-legacy.VzBJq7cP.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useSuppressShopPayModalOnLoad-legacy.CXz0UEmq.js","/cdn/shopifycloud/checkout-web/assets/c1/components-RedirectionNotice.module-legacy.BWilkqZF.js","/cdn/shopifycloud/checkout-web/assets/c1/Popover-legacy.DIcGlS_k.js","/cdn/shopifycloud/checkout-web/assets/c1/Choice-legacy.D2YNNjc-.js","/cdn/shopifycloud/checkout-web/assets/c1/Checkbox-legacy.C83t_6ua.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useForceShopPayUrl-legacy.DjcExVkJ.js","/cdn/shopifycloud/checkout-web/assets/c1/shipping-methods-grouping-legacy.BN_M5VO3.js","/cdn/shopifycloud/checkout-web/assets/c1/ShopPayLogo-legacy.D7gFeXeT.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useWalletsTimeout-legacy.Bk2dHGGc.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-usePostPurchase-legacy.IwrjKT4o.js","/cdn/shopifycloud/checkout-web/assets/c1/utilities-stopwatch-legacy.DsA6lJkg.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useWalletsMonorailTrack-legacy.BS3ttdF_.js","/cdn/shopifycloud/checkout-web/assets/c1/IncentiveBadge-legacy.B9cZs6po.js","/cdn/shopifycloud/checkout-web/assets/c1/cross-border-hooks-legacy.Dm28jz2f.js","/cdn/shopifycloud/checkout-web/assets/c1/AutocompleteField-hooks-legacy.BdR-KY5P.js","/cdn/shopifycloud/checkout-web/assets/c1/PendingShipping-legacy.VmjAieHh.js","/cdn/shopifycloud/checkout-web/assets/c1/useAddressMutationsWithNegotiation-legacy.DrH3NVOv.js","/cdn/shopifycloud/checkout-web/assets/c1/PaymentIcon-legacy.l-ssImgf.js","/cdn/shopifycloud/checkout-web/assets/c1/PaymentLine-legacy.8oMwlv6n.js","/cdn/shopifycloud/checkout-web/assets/c1/Theme-ThemeOverride-legacy.DS84Krg_.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useUpdateCheckoutAddress-legacy.COWF71F-.js","/cdn/shopifycloud/checkout-web/assets/c1/payment-usePaymentExemptionReason-legacy.D0PEibGG.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useShopPayProgressIntercepts-legacy.BFqBK1P0.js","/cdn/shopifycloud/checkout-web/assets/c1/Section-legacy.N-avEWD7.js","/cdn/shopifycloud/checkout-web/assets/c1/Section-SectionStyleOverride-legacy.CVPt4i_9.js","/cdn/shopifycloud/checkout-web/assets/c1/PaymentErrorBanner-legacy.RoqsJ2FY.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useGeneralPaymentErrorMessage-legacy.CyCX_XwX.js","/cdn/shopifycloud/checkout-web/assets/c1/StickyPayButton-StickyPayButton.module-legacy.C0ydrv1z.js","/cdn/shopifycloud/checkout-web/assets/c1/PayButton-helpers-legacy.CoP_Pt3X.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-payment-button-legacy.Z_sovQEn.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-usePreselectSpi-legacy.BJASSUvc.js","/cdn/shopifycloud/checkout-web/assets/c1/Switch-legacy.BkGNRop9.js","/cdn/shopifycloud/checkout-web/assets/c1/hooks-useAvailableShopPromotionDiscounts-legacy.B4Tsmevv.js","/cdn/shopifycloud/checkout-web/assets/c1/checkout-as-guest-amazon-pay-legacy.DlARzCBS.js","/cdn/shopifycloud/checkout-web/assets/c1/Middot-legacy.B-593a41.js","/cdn/shopifycloud/checkout-web/assets/c1/EstimatedDeliveryContent-legacy.CnzO7iNr.js","/cdn/shopifycloud/checkout-web/assets/c1/ShippingMethodRateLabel-legacy.Bvy1kjoz.js","/cdn/shopifycloud/checkout-web/assets/c1/shipping-methods-consolidated-included-legacy.DKyu_ve0.js","/cdn/shopifycloud/checkout-web/assets/c1/ShippingLines-legacy.DEjEqadn.js","/cdn/shopifycloud/checkout-web/assets/c1/ShipmentBreakdown-legacy.Cct8eHVE.js","/cdn/shopifycloud/checkout-web/assets/c1/MerchandiseModal-legacy.BPh9RgPc.js","/cdn/shopifycloud/checkout-web/assets/c1/ShippingMethodSelector-legacy.DgoyxWUS.js","/cdn/shopifycloud/checkout-web/assets/c1/TextArea-legacy.BLu9eZ1F.js","/cdn/shopifycloud/checkout-web/assets/c1/SubscriptionPriceBreakdown-legacy.DBjBq7CY.js","/cdn/shopifycloud/checkout-web/assets/c1/StockProblems-StockProblemsLineItemList-legacy.BSwVsY6K.js","/cdn/shopifycloud/checkout-web/assets/c1/extensibility-browser-engine-legacy.DWH8k9SJ.js","/cdn/shopifycloud/checkout-web/assets/c1/utilities-extension-execution-errors-legacy.CXwIm4y4.js","/cdn/shopifycloud/checkout-web/assets/c1/extensions-rpc-legacy.BCVSbKEC.js","/cdn/shopifycloud/checkout-web/assets/c1/component-RuntimeExtension-legacy.BBTFqTaD.js","/cdn/shopifycloud/checkout-web/assets/c1/AnnouncementRuntimeExtensions-legacy.DldKSq9B.js","/cdn/shopifycloud/checkout-web/assets/c1/QRCode-legacy.DoeKDdrL.js","/cdn/shopifycloud/checkout-web/assets/c1/utilities-dates-legacy.DCA0mtXE.js","/cdn/shopifycloud/checkout-web/assets/c1/NumberField-legacy.C6s24eKd.js","/cdn/shopifycloud/checkout-web/assets/c1/extensions-remote-dom-legacy.CiFy4a3J.js","/cdn/shopifycloud/checkout-web/assets/c1/EmailField-legacy.UWtKyiDm.js","/cdn/shopifycloud/checkout-web/assets/c1/Sheet-legacy.BHE-4Jes.js","/cdn/shopifycloud/checkout-web/assets/c1/useShopPaySessionTokenStorage-legacy.Ba3T0BGg.js","/cdn/shopifycloud/checkout-web/assets/c1/extension-targets-rendering-extension-targets-legacy.Dl-WJ0t8.js","/cdn/shopifycloud/checkout-web/assets/c1/dist-v4-legacy.hxLzMo8h.js","/cdn/shopifycloud/checkout-web/assets/c1/ExtensionsInner-legacy.WaZ8oylh.js","/cdn/shopifycloud/checkout-web/assets/c1/adapter-host-legacy.CKFR9nQX.js","/cdn/shopifycloud/checkout-web/assets/c1/sandbox.yFnJdgO9.worker.js","/cdn/shopifycloud/checkout-web/assets/c1/sandbox-2025-07.6kKHlBw6.worker.js","https://extensions.shopifycdn.com/shopifycloud/checkout-web/assets/c1/polyfills-entry-legacy.BhbDnkUj.worker.js"];
      var styles = [];
      var fontPreconnectUrls = ["https://fonts.shopifycdn.com"];
      var fontPrefetchUrls = ["https://fonts.shopifycdn.com/montserrat/montserrat_n4.81949fa0ac9fd2021e16436151e8eaa539321637.woff2?h1=a2FyaW5hcHJhdGFzLmNvbS5icg&hmac=ff97dcf0817eaa02b03598f3dca6835898fde7281e3e990008dbd655d4b0cbe1","https://fonts.shopifycdn.com/montserrat/montserrat_n7.3c434e22befd5c18a6b4afadb1e3d77c128c7939.woff2?h1=a2FyaW5hcHJhdGFzLmNvbS5icg&hmac=e87ddaeb436995efd222f45889efe06be448a57897b05fa318438059531f7ac7"];
      var imgPrefetchUrls = ["https://cdn.shopify.com/s/files/1/0917/8755/9193/files/Logotipo01_8_x320.png?v=1775093519"];

      function preconnect(url, callback) {
        var link = document.createElement('link');
        link.rel = 'dns-prefetch preconnect';
        link.href = url;
        link.crossOrigin = '';
        link.onload = link.onerror = callback;
        document.head.appendChild(link);
      }

      function preconnectAssets() {
        var resources = preconnectOrigins.concat(fontPreconnectUrls);
        var index = 0;
        (function next() {
          var res = resources[index++];
          if (res) preconnect(res, next);
        })();
      }

      function prefetch(url, as, callback) {
        var link = document.createElement('link');
        if (link.relList.supports('prefetch')) {
          link.rel = 'prefetch';
          link.fetchPriority = 'low';
          link.as = as;
          if (as === 'font') link.type = 'font/woff2';
          link.href = url;
          link.crossOrigin = '';
          link.onload = link.onerror = callback;
          document.head.appendChild(link);
        } else {
          var xhr = new XMLHttpRequest();
          xhr.open('GET', url, true);
          xhr.onloadend = callback;
          xhr.send();
        }
      }

      function prefetchAssets() {
        var resources = [].concat(
          scripts.map(function(url) { return [url, 'script']; }),
          styles.map(function(url) { return [url, 'style']; }),
          fontPrefetchUrls.map(function(url) { return [url, 'font']; }),
          imgPrefetchUrls.map(function(url) { return [url, 'image']; })
        );
        var index = 0;
        function run() {
          var res = resources[index++];
          if (res) prefetch(res[0], res[1], next);
        }
        var next = (self.requestIdleCallback || setTimeout).bind(self, run);
        next();
      }

      function onLoaded() {
        try {
          if (parseFloat(navigator.connection.effectiveType) > 2 && !navigator.connection.saveData) {
            preconnectAssets();
            prefetchAssets();
          }
        } catch (e) {}
      }

      if (document.readyState === 'complete') {
        onLoaded();
      } else {
        addEventListener('load', onLoaded);
      }
    })();
  