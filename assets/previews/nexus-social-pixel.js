(function (global) {
  'use strict';

  var injectedMetaId = '';
  var injectedTiktokId = '';
  var deepLinkHandled = false;

  function cleanId(val) {
    return typeof val === 'string' ? val.trim() : (val ? String(val).trim() : '');
  }

  function injectMetaPixel(pixelId) {
    var id = cleanId(pixelId);
    if (!id || injectedMetaId === id) return;
    injectedMetaId = id;

    if (!global.fbq) {
      /* Official Meta Pixel Base Code */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return;
        n = f.fbq = function () {
          n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
        };
        if (!f._fbq) f._fbq = n;
        n.push = n;
        n.loaded = true;
        n.version = '2.0';
        n.queue = [];
        t = b.createElement(e);
        t.async = true;
        t.src = v;
        s = b.getElementsByTagName(e)[0];
        if (s && s.parentNode) s.parentNode.insertBefore(t, s);
        else b.head.appendChild(t);
      })(global, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    }

    try {
      global.fbq('init', id);
      global.fbq('track', 'PageView');
    } catch (_) {}
  }

  function injectTiktokPixel(pixelId) {
    var id = cleanId(pixelId);
    if (!id || injectedTiktokId === id) return;
    injectedTiktokId = id;

    if (!global.ttq) {
      /* Official TikTok Pixel Base Code */
      (function (w, d, t) {
        w.TiktokAnalyticsObject = t;
        var ttq = (w[t] = w[t] || []);
        ttq.methods = [
          'page', 'track', 'identify', 'instances', 'debug', 'on', 'off',
          'once', 'ready', 'alias', 'group', 'enableCookie', 'disableCookie'
        ];
        ttq.setAndDefer = function (tObj, e) {
          tObj[e] = function () {
            tObj.push([e].concat(Array.prototype.slice.call(arguments, 0)));
          };
        };
        for (var i = 0; i < ttq.methods.length; i++) {
          ttq.setAndDefer(ttq, ttq.methods[i]);
        }
        ttq.instance = function (tName) {
          var e = ttq._i[tName] || [];
          for (var n = 0; n < ttq.methods.length; n++) {
            ttq.setAndDefer(e, ttq.methods[n]);
          }
          return e;
        };
        ttq.load = function (e, n) {
          var i = 'https://analytics.tiktok.com/i18n/pixel/events.js';
          ttq._i = ttq._i || {};
          ttq._i[e] = [];
          ttq._i[e]._u = i;
          ttq._t = ttq._t || {};
          ttq._t[e] = +new Date();
          ttq._o = ttq._o || {};
          ttq._o[e] = n || {};
          var o = document.createElement('script');
          o.type = 'text/javascript';
          o.async = true;
          o.src = i + '?sdkid=' + encodeURIComponent(e) + '&lib=' + t;
          var a = document.getElementsByTagName('script')[0];
          if (a && a.parentNode) a.parentNode.insertBefore(o, a);
          else d.head.appendChild(o);
        };
      })(global, document, 'ttq');
    }

    try {
      global.ttq.load(id);
      global.ttq.page();
    } catch (_) {}
  }

  function syncSettings(settings) {
    if (!settings || typeof settings !== 'object') return;
    if (settings.metaPixelId) injectMetaPixel(settings.metaPixelId);
    if (settings.tiktokPixelId) injectTiktokPixel(settings.tiktokPixelId);
  }

  function toNum(v) {
    var n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function trackViewContent(product) {
    if (!product) return;
    var pid = String(product.id || '');
    var pname = String(product.name || product.title || pid);
    var price = toNum(product.price);
    if (global.fbq && injectedMetaId) {
      try {
        global.fbq('track', 'ViewContent', {
          content_ids: [pid],
          content_type: 'product',
          content_name: pname,
          value: price,
          currency: 'DZD'
        });
      } catch (_) {}
    }
    if (global.ttq && injectedTiktokId) {
      try {
        global.ttq.track('ViewContent', {
          content_id: pid,
          content_type: 'product',
          content_name: pname,
          value: price,
          currency: 'DZD'
        });
      } catch (_) {}
    }
  }

  function trackAddToCart(product, qty, unitPrice) {
    if (!product) return;
    var pid = String(product.id || '');
    var pname = String(product.name || product.title || pid);
    var q = Math.max(1, toNum(qty) || 1);
    var price = toNum(unitPrice !== undefined ? unitPrice : product.price);
    var val = price * q;
    if (global.fbq && injectedMetaId) {
      try {
        global.fbq('track', 'AddToCart', {
          content_ids: [pid],
          content_type: 'product',
          content_name: pname,
          value: val,
          currency: 'DZD'
        });
      } catch (_) {}
    }
    if (global.ttq && injectedTiktokId) {
      try {
        global.ttq.track('AddToCart', {
          content_id: pid,
          content_type: 'product',
          content_name: pname,
          quantity: q,
          value: val,
          currency: 'DZD'
        });
      } catch (_) {}
    }
  }

  function normalizeItems(items) {
    return (Array.isArray(items) ? items : []).map(function (it) {
      return {
        id: String(it.productId || it.id || ''),
        name: String(it.name || it.productName || it.productId || it.id || ''),
        qty: Math.max(1, toNum(it.qty || it.quantity || 1)),
        price: toNum(it.price || it.unitPrice || 0)
      };
    }).filter(function (it) { return it.id; });
  }

  function trackInitiateCheckout(items, total) {
    var list = normalizeItems(items);
    var ids = list.map(function (it) { return it.id; });
    var numItems = list.reduce(function (s, it) { return s + it.qty; }, 0) || 1;
    var val = toNum(total);
    if (global.fbq && injectedMetaId) {
      try {
        global.fbq('track', 'InitiateCheckout', {
          content_ids: ids,
          content_type: 'product',
          num_items: numItems,
          value: val,
          currency: 'DZD'
        });
      } catch (_) {}
    }
    if (global.ttq && injectedTiktokId) {
      try {
        global.ttq.track('InitiateCheckout', {
          content_id: ids[0] || '',
          contents: list.map(function (it) {
            return { content_id: it.id, content_name: it.name, quantity: it.qty, price: it.price };
          }),
          value: val,
          currency: 'DZD'
        });
      } catch (_) {}
    }
  }

  function trackPurchase(orderId, items, total) {
    var list = normalizeItems(items);
    var ids = list.map(function (it) { return it.id; });
    var numItems = list.reduce(function (s, it) { return s + it.qty; }, 0) || 1;
    var val = toNum(total);
    if (global.fbq && injectedMetaId) {
      try {
        global.fbq('track', 'Purchase', {
          content_ids: ids,
          content_type: 'product',
          num_items: numItems,
          value: val,
          currency: 'DZD',
          order_id: String(orderId || '')
        });
      } catch (_) {}
    }
    if (global.ttq && injectedTiktokId) {
      try {
        global.ttq.track('Purchase', {
          content_id: ids[0] || '',
          contents: list.map(function (it) {
            return { content_id: it.id, content_name: it.name, quantity: it.qty, price: it.price };
          }),
          value: val,
          currency: 'DZD'
        });
      } catch (_) {}
    }
  }

  function handleDeepLink(products, openProductFn) {
    if (deepLinkHandled || typeof openProductFn !== 'function') return false;
    var q = '';
    try {
      q = new URLSearchParams(global.location.search).get('product') || '';
    } catch (_) {}
    if (!q) return false;
    var list = Array.isArray(products) ? products : [];
    var target = list.find(function (p) { return String(p.id) === String(q); })
      || list.find(function (p) { return String(p.id).toLowerCase() === String(q).toLowerCase(); });
    if (!target) return false;
    deepLinkHandled = true;
    try {
      openProductFn(target.id);
      trackViewContent(target);
    } catch (_) {}
    return true;
  }

  global.NexusSocialPixel = {
    syncSettings: syncSettings,
    trackViewContent: trackViewContent,
    trackAddToCart: trackAddToCart,
    trackInitiateCheckout: trackInitiateCheckout,
    trackPurchase: trackPurchase,
    handleDeepLink: handleDeepLink
  };
})(window);
