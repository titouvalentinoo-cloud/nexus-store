/**
 * Vérone — Offline-First Store Core Engine
 * Syncs between app1-storefront and app2-admin via localStorage,
 * with shared/data.json seeding and Firebase RTDB stub support.
 */
(function (global) {
  'use strict';

  var STORAGE_KEYS = {
    DATA: 'verone_store_data_v4',
    CART: 'verone_store_cart_v2',
    WISHLIST: 'verone_store_wishlist_v2',
    THEME: 'verone_theme_v2',
    LANG: 'verone_lang_v2'
  };

  var DEFAULT_SEED = {
    brand: {
      name: 'VÉRONE',
      sub: 'HAUTE PARFUMERIE - ALGER',
      currency: 'DA'
    },
    settings: {
      adminPin: '1234',
      defaultTheme: 'light',
      defaultLang: 'fr'
    },
    products: [
      {
        id: 'vrn-oud-imperial',
        name: 'Oud Impérial',
        badge: 'Best-seller',
        subtitle: {
          fr: "Bois d'Oud • Encens • Cuir",
          en: 'Oud Wood • Incense • Leather',
          ar: 'خشب العود • بخور • جلد'
        },
        description: {
          fr: "Un élixir majestueux de oud du Cambodge vieilli en fûts de chêne brûlé, enveloppé d'encens sacré et de cuir florentin.",
          en: 'A commanding elixir of Cambodian oud aged in charred oak barrels, wrapped in sacred incense and Florentine leather.',
          ar: 'إكسير مهيب من العود الكمبودي المعتق في براميل البلوط المحروق، يلفه البخور المقدس والجلد الفلورنسي.'
        },
        concentration: 'Extrait de Parfum',
        category: 'Oud & Bois',
        featured: true,
        image: '../assets/images/oud-imperial.jpg?v=2',
        longevity: 95,
        sillage: 92,
        notes: {
          top: ['Safran', 'Poivre Rose', 'Bergamote'],
          heart: ['Oud du Cambodge', 'Encens', 'Rose Turque'],
          base: ['Cuir Florentin', 'Ambre Gris', 'Chêne Vieilli']
        },
        variants: {
          '50ml': { price: 14500, stock: 12 },
          '100ml': { price: 22900, stock: 7 },
          'Sample': { price: 2400, stock: 25 }
        }
      },
      {
        id: 'vrn-ambre-solaire',
        name: 'Ambre Solaire',
        badge: '',
        subtitle: {
          fr: 'Ambre chaud • Vanille • Cannelle',
          en: 'Warm Amber • Vanilla • Cinnamon',
          ar: 'عنبر دافئ • فانيليا • قرفة'
        },
        description: {
          fr: "La chaleur dorée du crépuscule : résine d'ambre, gousses de vanille de Madagascar et écorce de cannelle épicée.",
          en: 'Golden twilight warmth: amber resin, Madagascar vanilla pods, and spiced cinnamon bark.',
          ar: 'دفء الغسق الذهبي: راتنج العنبر، قرون فانيليا مدغشقر ولحاء القرفة المتبل.'
        },
        concentration: 'Eau de Parfum',
        category: 'Ambre & Épices',
        featured: false,
        image: '../assets/images/ambre-solaire.jpg?v=2',
        longevity: 90,
        sillage: 86,
        notes: {
          top: ['Cannelle', 'Cardamome', 'Orange Amère'],
          heart: ['Ambre Doré', 'Labdanum', 'Myrrhe'],
          base: ['Vanille de Madagascar', 'Fève Tonka', 'Benjoin']
        },
        variants: {
          '50ml': { price: 12800, stock: 14 },
          '100ml': { price: 19500, stock: 6 },
          'Sample': { price: 2100, stock: 22 }
        }
      },
      {
        id: 'vrn-cuir-de-verone',
        name: 'Cuir de Vérone',
        badge: 'Nouveau',
        subtitle: {
          fr: 'Cuir de Toscane • Tabac • Épices',
          en: 'Tuscan Leather • Tobacco • Spices',
          ar: 'جلد توسكان • تبغ • توابل'
        },
        description: {
          fr: "L'élégance sur mesure : cuir souple de Toscane posé sur des feuilles de tabac blond et des épices chaudes.",
          en: 'Tailored elegance: supple Tuscan leather layered over blonde tobacco leaves and warm spices.',
          ar: 'أناقة متقنة: جلد توسكان مرن فوق أوراق التبغ الأشقر والتوابل الدافئة.'
        },
        concentration: 'Extrait de Parfum',
        category: 'Cuir & Tabac',
        featured: false,
        image: '../assets/images/cuir-verone.jpg?v=2',
        longevity: 93,
        sillage: 88,
        notes: {
          top: ['Baies de Genièvre', 'Poivre Noir', 'Muscade'],
          heart: ['Cuir de Toscane', 'Feuille de Tabac', 'Iris'],
          base: ["Cèdre de l'Atlas", 'Vétiver Fumé', 'Patchouli']
        },
        variants: {
          '50ml': { price: 15200, stock: 9 },
          '100ml': { price: 23800, stock: 4 },
          'Sample': { price: 2500, stock: 18 }
        }
      },
      {
        id: 'vrn-rose-de-constantine',
        name: 'Rose de Constantine',
        badge: '',
        subtitle: {
          fr: 'Rose de Damas • Safran • Patchouli',
          en: 'Damask Rose • Saffron • Patchouli',
          ar: 'ورد دمشقي • زعفران • باتشولي'
        },
        description: {
          fr: 'Un portrait floral-oriental opulent où la rose de Damas rencontre le safran rouge et le patchouli velouté.',
          en: 'An opulent floral-oriental portrait where Damask rose meets red saffron and velvety patchouli.',
          ar: 'لوحة زهرية شرقية فاخرة يلتقي فيها الورد الدمشقي بالزعفران الأحمر والباتشولي المخملي.'
        },
        concentration: 'Extrait de Parfum',
        category: 'Floraux & Violette',
        featured: false,
        image: '../assets/images/rose-constantine.jpg?v=2',
        longevity: 89,
        sillage: 84,
        notes: {
          top: ['Safran Rouge', 'Litchi Rose', 'Mandarine'],
          heart: ['Rose de Damas', 'Violette', 'Pivoine'],
          base: ['Patchouli', 'Bois de Cachemire', 'Musc Blanc']
        },
        variants: {
          '50ml': { price: 13900, stock: 11 },
          '100ml': { price: 21500, stock: 5 },
          'Sample': { price: 2300, stock: 20 }
        }
      },
      {
        id: 'vrn-coffret-decouverte',
        name: 'Coffret Découverte',
        badge: 'Coffret',
        subtitle: {
          fr: '5 × 10ml • Toute la Collection Privée',
          en: '5 × 10ml • Complete Private Collection',
          ar: '5 × 10 مل • المجموعة الخاصة الكاملة'
        },
        description: {
          fr: 'Cinq vaporisateurs de voyage 10ml présentés dans un écrin en lin beige : Oud Impérial, Ambre Solaire, Cuir de Vérone, Rose de Constantine et Santal Doré.',
          en: 'Five 10ml travel atomizers presented in a cream linen gift box: Oud Impérial, Ambre Solaire, Cuir de Vérone, Rose de Constantine, and Santal Doré.',
          ar: 'خمس عبوات سفر سعة 10 مل في علبة كتان فاخرة: عود إمبريال، عنبر سولير، جلد فيرون، روز قسنطينة وصندل ذهبي.'
        },
        concentration: 'Coffret 5×10ml',
        category: 'Coffrets Découverte',
        featured: false,
        image: '../assets/images/decant-discovery.jpeg?v=2',
        longevity: 92,
        sillage: 85,
        notes: {
          top: ['Safran', 'Cannelle', 'Bergamote'],
          heart: ['Oud', 'Rose de Damas', 'Cuir'],
          base: ['Ambre', 'Vanille', 'Santal']
        },
        variants: {
          '50ml': { price: 5500, stock: 16 },
          '100ml': { price: 9800, stock: 8 },
          'Sample': { price: 1500, stock: 30 }
        }
      }
    ],
    promoCodes: [
      { code: 'VERONE10', type: 'percent', value: 10, minOrder: 3000, active: true },
      { code: 'OUD20', type: 'percent', value: 20, minOrder: 15000, active: true },
      { code: 'ALGER500', type: 'fixed', value: 500, minOrder: 5000, active: true }
    ],
    orders: [
      {
        id: 'VRN-2026-8412',
        createdAt: '2026-12-24T15:30:00.000Z',
        customer: {
          name: 'Amine Benali',
          phone: '0550123456',
          wilayaCode: '16',
          wilayaName: 'Alger',
          commune: 'Hydra',
          address: 'Rue Didouche Mourad, Hydra'
        },
        deliveryType: 'home',
        shippingFee: 500,
        promoCode: 'VERONE10',
        discount: 1450,
        subtotal: 14500,
        total: 13550,
        status: 'Confirmed',
        items: [
          { productId: 'vrn-oud-imperial', name: 'Oud Impérial', volume: '50ml', price: 14500, qty: 1 }
        ],
        notes: 'Appeler avant livraison SVP'
      },
      {
        id: 'VRN-2026-8419',
        createdAt: '2026-12-25T10:15:00.000Z',
        customer: {
          name: 'Yasmine Khelifi',
          phone: '0661987654',
          wilayaCode: '31',
          wilayaName: 'Oran',
          commune: 'Bir El Djir',
          address: 'Stop-Desk Vérone Oran'
        },
        deliveryType: 'stopdesk',
        shippingFee: 400,
        promoCode: null,
        discount: 0,
        subtotal: 13900,
        total: 14300,
        status: 'Pending',
        items: [
          { productId: 'vrn-rose-de-constantine', name: 'Rose de Constantine', volume: '50ml', price: 13900, qty: 1 }
        ],
        notes: ''
      }
    ]
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function buildDefaultShippingRates() {
    var rates = {};
    var list = global.VERONE_WILAYAS || [];
    for (var i = 0; i < list.length; i++) {
      rates[list[i].code] = {
        stopDesk: list[i].stopDesk,
        home: list[i].home
      };
    }
    return rates;
  }

  function buildInitialData() {
    var data = clone(DEFAULT_SEED);
    data.shippingRates = buildDefaultShippingRates();
    return data;
  }

  var StoreCore = {
    getData: function () {
      try {
        var raw = localStorage.getItem(STORAGE_KEYS.DATA);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (!parsed.shippingRates) parsed.shippingRates = buildDefaultShippingRates();
          if (!parsed.promoCodes) parsed.promoCodes = clone(DEFAULT_SEED.promoCodes);
          if (!parsed.orders) parsed.orders = [];
          if (!parsed.products) parsed.products = clone(DEFAULT_SEED.products);
          if (!parsed.settings) parsed.settings = clone(DEFAULT_SEED.settings);
          return parsed;
        }
      } catch (e) {
        console.warn('Vérone StoreCore: failed to read localStorage, using seed.', e);
      }
      var initial = buildInitialData();
      this.saveData(initial);
      return initial;
    },

    saveData: function (data) {
      try {
        localStorage.setItem(STORAGE_KEYS.DATA, JSON.stringify(data));
      } catch (e) {
        console.warn('Vérone StoreCore: failed to write localStorage.', e);
      }
      this.syncToFirebase(data);
    },

    resetToSeed: function () {
      var initial = buildInitialData();
      this.saveData(initial);
      return initial;
    },

    hydrateFromJsonIfEmpty: function (callback) {
      var existing = localStorage.getItem(STORAGE_KEYS.DATA);
      if (existing) {
        if (callback) callback(this.getData());
        return;
      }
      var self = this;
      if (typeof fetch === 'function' && global.location && global.location.protocol !== 'file:') {
        fetch('../shared/data.json')
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function (json) {
            json.shippingRates = json.shippingRates || buildDefaultShippingRates();
            self.saveData(json);
            if (callback) callback(json);
          })
          .catch(function () {
            var data = self.getData();
            if (callback) callback(data);
          });
      } else {
        var data = this.getData();
        if (callback) callback(data);
      }
    },

    syncToFirebase: function (data) {
      var cfg = global.VERONE_FIREBASE_CONFIG;
      if (!cfg || !cfg.enabled || !cfg.databaseURL) return;
      try {
        fetch(cfg.databaseURL.replace(/\/$/, '') + '/verone.json', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            products: data.products,
            orders: data.orders,
            shippingRates: data.shippingRates,
            promoCodes: data.promoCodes,
            settings: data.settings
          })
        }).catch(function () {});
      } catch (e) {}
    },

    getCart: function () {
      try {
        var raw = localStorage.getItem(STORAGE_KEYS.CART);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    },

    saveCart: function (cart) {
      try {
        localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
      } catch (e) {}
    },

    getWishlist: function () {
      try {
        var raw = localStorage.getItem(STORAGE_KEYS.WISHLIST);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    },

    toggleWishlist: function (productId) {
      var list = this.getWishlist();
      var idx = list.indexOf(productId);
      if (idx >= 0) {
        list.splice(idx, 1);
      } else {
        list.push(productId);
      }
      try {
        localStorage.setItem(STORAGE_KEYS.WISHLIST, JSON.stringify(list));
      } catch (e) {}
      return list;
    },

    getTheme: function () {
      return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
    },

    setTheme: function (theme) {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
      document.documentElement.setAttribute('data-theme', theme);
    },

    getLang: function () {
      return localStorage.getItem(STORAGE_KEYS.LANG) || 'fr';
    },

    setLang: function (lang) {
      localStorage.setItem(STORAGE_KEYS.LANG, lang);
      document.documentElement.setAttribute('lang', lang);
      document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    },

    formatPrice: function (amount) {
      var n = Number(amount) || 0;
      return n.toLocaleString('en-US') + ' DA';
    },

    generateOrderId: function () {
      var yr = new Date().getFullYear();
      var rand = Math.floor(1000 + Math.random() * 9000);
      return 'VRN-' + yr + '-' + rand;
    },

    getShippingRate: function (wilayaCode, deliveryType) {
      var data = this.getData();
      var rates = data.shippingRates && data.shippingRates[wilayaCode];
      if (!rates) {
        var w = (global.VERONE_WILAYAS || []).find(function (item) {
          return item.code === wilayaCode;
        });
        if (!w) return 0;
        return deliveryType === 'stopdesk' ? w.stopDesk : w.home;
      }
      return deliveryType === 'stopdesk' ? Number(rates.stopDesk) : Number(rates.home);
    },

    validatePromo: function (codeStr, subtotal) {
      if (!codeStr) return null;
      var code = codeStr.trim().toUpperCase();
      var data = this.getData();
      var found = (data.promoCodes || []).find(function (p) {
        return p.code.toUpperCase() === code && p.active;
      });
      if (!found) return null;
      if (subtotal < (found.minOrder || 0)) return null;
      var discount = found.type === 'percent'
        ? Math.round((subtotal * found.value) / 100)
        : Math.min(subtotal, Number(found.value));
      return { promo: found, discount: discount };
    },

    placeOrder: function (orderPayload) {
      var data = this.getData();
      var orderId = this.generateOrderId();
      var newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: orderPayload.customer,
        deliveryType: orderPayload.deliveryType,
        shippingFee: orderPayload.shippingFee,
        promoCode: orderPayload.promoCode || null,
        discount: orderPayload.discount || 0,
        subtotal: orderPayload.subtotal,
        total: orderPayload.total,
        status: 'Pending',
        items: orderPayload.items,
        notes: orderPayload.notes || ''
      };

      for (var i = 0; i < newOrder.items.length; i++) {
        var item = newOrder.items[i];
        var prod = data.products.find(function (p) { return p.id === item.productId; });
        if (prod && prod.variants && prod.variants[item.volume]) {
          prod.variants[item.volume].stock = Math.max(0, prod.variants[item.volume].stock - item.qty);
        }
      }

      data.orders.unshift(newOrder);
      this.saveData(data);
      this.saveCart([]);
      return newOrder;
    },

    exportBackupJson: function () {
      var data = this.getData();
      return JSON.stringify(data, null, 2);
    },

    importBackupJson: function (jsonString) {
      var parsed = JSON.parse(jsonString);
      if (!parsed || !Array.isArray(parsed.products)) {
        throw new Error('Invalid Vérone backup format');
      }
      if (!parsed.shippingRates) parsed.shippingRates = buildDefaultShippingRates();
      if (!parsed.promoCodes) parsed.promoCodes = [];
      if (!parsed.orders) parsed.orders = [];
      if (!parsed.settings) parsed.settings = clone(DEFAULT_SEED.settings);
      this.saveData(parsed);
      return parsed;
    }
  };

  global.VeroneStore = StoreCore;
})(typeof window !== 'undefined' ? window : globalThis);
