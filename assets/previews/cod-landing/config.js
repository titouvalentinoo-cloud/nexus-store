/**
 * COD Landing Page — Configuration & Pixel Hooks
 * Edit toggles and Pixel IDs below.
 */
(function (global) {
  'use strict';

  const COD_CONFIG = {
    enableBundles: true,
    enableSizeGuide: true,
    enablePromoCode: true,

    // Leave empty for safe no-op until advertiser Pixel IDs are configured
    metaPixelId: '',
    tiktokPixelId: '',

    promoCodes: {
      NEXUS10: 0.10
    },

    product: {
      id: 'ralph-half-zipper',
      name: 'Ralph- Half Zipper',
      price: 2900,
      compareAtPrice: 3500,
      discountBadge: '-17%',
      colors: [
        { key: 'noir', labelAr: 'أسود (Noir)', labelFr: 'Noir', labelEn: 'Noir', hex: '#111111', img: './images/ralph-noir.jpg' },
        { key: 'blanc', labelAr: 'أبيض (Blanc)', labelFr: 'Blanc', labelEn: 'Blanc', hex: '#F5F5F5', img: './images/ralph-blanc.jpg' },
        { key: 'bleunuit', labelAr: 'أزرق ليلي (Bleu Nuit)', labelFr: 'Bleu Nuit', labelEn: 'Bleu Nuit', hex: '#14213D', img: './images/ralph-bleunuit.jpg' }
      ],
      sizes: ['S', 'M', 'L', 'XL'],
      bundles: [
        { qty: 1, price: 2900, compareAt: 3500, badge: '' },
        { qty: 2, price: 5200, compareAt: 5800, badge: '' },
        { qty: 3, price: 7500, compareAt: 8700, badge: 'best' }
      ]
    }
  };

  function hasMeta() {
    return Boolean(COD_CONFIG.metaPixelId && typeof global.fbq === 'function');
  }

  function hasTiktok() {
    return Boolean(COD_CONFIG.tiktokPixelId && typeof global.ttq === 'object' && typeof global.ttq.track === 'function');
  }

  const COD_PIXEL = {
    init: function () {
      if (COD_CONFIG.metaPixelId && global.NexusSocialPixel && typeof global.NexusSocialPixel.syncSettings === 'function') {
        global.NexusSocialPixel.syncSettings({
          metaPixelId: COD_CONFIG.metaPixelId,
          tiktokPixelId: COD_CONFIG.tiktokPixelId
        });
      }
    },
    trackViewContent: function (payload) {
      try {
        if (hasMeta()) {
          global.fbq('track', 'ViewContent', {
            content_name: payload.name,
            content_ids: [payload.id],
            content_type: 'product',
            value: payload.value,
            currency: 'DZD'
          });
        }
        if (hasTiktok()) {
          global.ttq.track('ViewContent', {
            content_id: payload.id,
            content_name: payload.name,
            value: payload.value,
            currency: 'DZD'
          });
        }
      } catch (_) {}
    },
    trackInitiateCheckout: function (payload) {
      try {
        if (hasMeta()) {
          global.fbq('track', 'InitiateCheckout', {
            content_ids: [payload.id],
            num_items: payload.qty,
            value: payload.value,
            currency: 'DZD'
          });
        }
        if (hasTiktok()) {
          global.ttq.track('InitiateCheckout', {
            content_id: payload.id,
            quantity: payload.qty,
            value: payload.value,
            currency: 'DZD'
          });
        }
      } catch (_) {}
    },
    trackPurchase: function (payload) {
      try {
        if (hasMeta()) {
          global.fbq('track', 'Purchase', {
            content_ids: [payload.id],
            content_type: 'product',
            num_items: payload.qty,
            value: payload.total,
            currency: 'DZD'
          });
        }
        if (hasTiktok()) {
          global.ttq.track('CompletePayment', {
            content_id: payload.id,
            quantity: payload.qty,
            value: payload.total,
            currency: 'DZD'
          });
        }
      } catch (_) {}
    }
  };

  global.COD_CONFIG = COD_CONFIG;
  global.COD_PIXEL = COD_PIXEL;
})(window);
