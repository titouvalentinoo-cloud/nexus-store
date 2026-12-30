/**
 * Vérone Storefront Application (app1-storefront)
 */
(function () {
  'use strict';

  var Store = window.VeroneStore;
  var I18N = window.VERONE_I18N;
  var WILAYAS = window.VERONE_WILAYAS;
  var Icons = window.VeroneIcons;

  var state = {
    lang: Store.getLang(),
    theme: Store.getTheme(),
    categoryFilter: 'All',
    searchQuery: '',
    activeProduct: null,
    selectedVolume: '50ml',
    appliedPromoCode: null,
    deliveryType: 'stopdesk',
    selectedWilaya: '16'
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.fr;
    return dict[key] || (I18N.fr[key] || key);
  }

  function locText(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj[state.lang] || obj.fr || obj.en || '';
  }

  function showToast(msg) {
    var container = document.getElementById('toastContainer');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () { el.remove(); }, 3000);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function applyTheme(theme) {
    state.theme = theme;
    Store.setTheme(theme);
    var btn = document.getElementById('themeToggle');
    if (btn) btn.innerHTML = theme === 'dark' ? Icons.sun : Icons.moon;
  }

  function applyLang(lang) {
    state.lang = lang;
    Store.setLang(lang);
    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (key) el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (key) el.setAttribute('placeholder', t(key));
    });
    renderCatalog();
    renderCart();
  }

  function observeReveals() {
    var els = document.querySelectorAll('.reveal:not(.is-visible)');
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function updateWishlistBadge() {
    var list = Store.getWishlist();
    var badge = document.getElementById('wishlistCountBadge');
    if (list.length > 0) {
      badge.style.display = 'flex';
      badge.textContent = list.length;
    } else {
      badge.style.display = 'none';
    }
  }

  function renderCatalog() {
    var data = Store.getData();
    var wishlist = Store.getWishlist();
    var q = state.searchQuery.trim().toLowerCase();

    var filtered = (data.products || []).filter(function (p) {
      var matchCat = state.categoryFilter === 'All' || p.category === state.categoryFilter;
      var notesStr = []
        .concat((p.notes && p.notes.top) || [], (p.notes && p.notes.heart) || [], (p.notes && p.notes.base) || [])
        .join(' ')
        .toLowerCase();
      var matchSearch = !q ||
        p.name.toLowerCase().indexOf(q) !== -1 ||
        locText(p.subtitle).toLowerCase().indexOf(q) !== -1 ||
        notesStr.indexOf(q) !== -1;
      return matchCat && matchSearch;
    });

    var grid = document.getElementById('productGrid');
    if (!filtered.length) {
      grid.innerHTML = '<div class="glass-card" style="padding:2rem; grid-column:1/-1; text-align:center; color:var(--text-muted);">Aucun parfum trouvé.</div>';
      return;
    }

    grid.innerHTML = filtered.map(function (p) {
      var v50 = p.variants && p.variants['50ml'];
      var displayPrice = v50 ? v50.price : 0;
      var canQuickAdd = v50 && v50.stock > 0;
      var isFav = wishlist.indexOf(p.id) !== -1;
      var sizesLabel = p.category === 'Coffrets Découverte' ? '5 × 10ml' : '50ml | 100ml';

      return '<article class="product-card reveal is-visible">' +
        '<div class="product-media" data-open-id="' + escapeHtml(p.id) + '">' +
          (p.badge ? '<span class="product-top-badge">' + escapeHtml(p.badge) + '</span>' : '') +
          '<button type="button" class="wishlist-card-btn" data-wish-id="' + escapeHtml(p.id) + '" aria-label="Wishlist">' +
            (isFav ? Icons.heartFilled : Icons.heart) +
          '</button>' +
          '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" />' +
        '</div>' +
        '<div class="product-row-1">' +
          '<h3 class="product-title" data-open-id="' + escapeHtml(p.id) + '">' + escapeHtml(p.name) + '</h3>' +
          '<span class="product-sizes">' + escapeHtml(sizesLabel) + '</span>' +
        '</div>' +
        '<div class="product-conc">' + escapeHtml(p.concentration) + '</div>' +
        '<div class="product-row-2">' +
          '<span class="product-notes-line">' + escapeHtml(locText(p.subtitle)) + '</span>' +
          '<span class="product-price">' + escapeHtml(Store.formatPrice(displayPrice)) + '</span>' +
        '</div>' +
        '<button type="button" class="btn btn-primary add-pill-btn" data-quick-add="' + escapeHtml(p.id) + '" ' + (canQuickAdd ? '' : 'disabled') + '>' +
          escapeHtml(canQuickAdd ? t('addToCartBtn') : t('outOfStock')) +
        '</button>' +
      '</article>';
    }).join('');

    grid.querySelectorAll('[data-open-id]').forEach(function (el) {
      el.addEventListener('click', function () {
        openProductModal(el.getAttribute('data-open-id'));
      });
    });

    grid.querySelectorAll('[data-wish-id]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        Store.toggleWishlist(btn.getAttribute('data-wish-id'));
        updateWishlistBadge();
        renderCatalog();
      });
    });

    grid.querySelectorAll('[data-quick-add]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        addToCart(btn.getAttribute('data-quick-add'), '50ml', 1);
      });
    });

    var heroBtn = document.getElementById('heroFeaturedBtn');
    var featured = data.products.find(function (p) { return p.id === 'vrn-coffret-decouverte'; }) || data.products.find(function (p) { return p.featured; }) || data.products[0];
    if (heroBtn && featured) {
      heroBtn.onclick = function () { openProductModal(featured.id); };
    }
  }

  /* ========================================================================
     Product Detail Modal (50ml / 100ml / Sample + Notes Pyramid)
     ======================================================================== */
  function openProductModal(productId) {
    var data = Store.getData();
    var product = data.products.find(function (p) { return p.id === productId; });
    if (!product) return;
    state.activeProduct = product;
    var vols = ['50ml', '100ml', 'Sample'];
    var firstAvailable = vols.find(function (v) { return product.variants[v] && product.variants[v].stock > 0; }) || '50ml';
    state.selectedVolume = firstAvailable;

    renderProductModal();
    document.getElementById('productModalOverlay').classList.add('open');
    document.getElementById('productModalOverlay').setAttribute('aria-hidden', 'false');
    if (window.NexusSocialPixel) {
      var unitP = (product.variants[firstAvailable] && product.variants[firstAvailable].price) || product.price || 0;
      window.NexusSocialPixel.trackViewContent({ id: product.id, name: product.name, price: unitP });
    }
  }

  function renderProductModal() {
    var p = state.activeProduct;
    if (!p) return;
    var vols = ['50ml', '100ml', 'Sample'];
    var currentVar = p.variants[state.selectedVolume] || { price: 0, stock: 0 };

    var volButtons = vols.map(function (v) {
      var info = p.variants[v] || { price: 0, stock: 0 };
      var active = v === state.selectedVolume ? 'active' : '';
      var label = v === 'Sample' ? (state.lang === 'ar' ? 'عينة' : (state.lang === 'fr' ? 'Échantillon' : 'Sample')) : v;
      return '<button type="button" class="vol-btn ' + active + '" data-vol="' + v + '" ' + (info.stock <= 0 ? 'disabled' : '') + '>' +
        '<strong>' + escapeHtml(label) + '</strong>' +
        '<small>' + Store.formatPrice(info.price) + '</small>' +
      '</button>';
    }).join('');

    var body = document.getElementById('productModalBody');
    body.innerHTML =
      '<div class="detail-visual">' +
        '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" />' +
      '</div>' +
      '<div>' +
        '<span class="badge badge-accent">' + escapeHtml(p.concentration) + ' • ' + escapeHtml(p.category) + '</span>' +
        '<h2 style="font-family:var(--font-display); font-size:1.85rem; margin:0.45rem 0 0.25rem;">' + escapeHtml(p.name) + '</h2>' +
        '<p style="color:var(--accent-dark); font-size:0.92rem; font-weight:600; margin-bottom:0.75rem;">' + escapeHtml(locText(p.subtitle)) + '</p>' +
        '<p style="color:var(--text-secondary); font-size:0.9rem; margin-bottom:1.1rem;">' + escapeHtml(locText(p.description)) + '</p>' +

        '<div style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">' + escapeHtml(t('selectVolume')) + '</div>' +
        '<div class="volume-grid">' + volButtons + '</div>' +

        '<div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:1rem;">' +
          '<strong style="font-size:1.3rem;">' + escapeHtml(Store.formatPrice(currentVar.price)) + '</strong>' +
          '<span class="badge ' + (currentVar.stock > 5 ? 'badge-success' : (currentVar.stock > 0 ? 'badge-warning' : 'badge-danger')) + '">' +
            (currentVar.stock > 0 ? currentVar.stock + ' ' + escapeHtml(t('inStock')) : escapeHtml(t('outOfStock'))) +
          '</span>' +
        '</div>' +

        '<div style="display:flex; gap:0.75rem; align-items:center; margin-bottom:1.2rem;">' +
          '<input type="number" class="input" id="modalQtyInput" value="1" min="1" max="' + Math.max(1, currentVar.stock) + '" style="width:82px;" />' +
          '<button type="button" class="btn btn-primary" id="modalAddBtn" style="flex:1;" ' + (currentVar.stock <= 0 ? 'disabled' : '') + '>' +
            escapeHtml(t('addToCart')) +
          '</button>' +
        '</div>' +

        '<div style="font-size:0.8rem; color:var(--text-muted); font-weight:600;">' + escapeHtml(t('notesPyramid')) + '</div>' +
        '<div class="notes-pyramid">' +
          '<div class="note-tier"><strong>' + escapeHtml(t('topNotes')) + '</strong><span>' + escapeHtml((p.notes.top || []).join(', ')) + '</span></div>' +
          '<div class="note-tier"><strong>' + escapeHtml(t('heartNotes')) + '</strong><span>' + escapeHtml((p.notes.heart || []).join(', ')) + '</span></div>' +
          '<div class="note-tier"><strong>' + escapeHtml(t('baseNotes')) + '</strong><span>' + escapeHtml((p.notes.base || []).join(', ')) + '</span></div>' +
        '</div>' +

        '<div class="meter-row">' +
          '<div class="meter-label"><span>' + escapeHtml(t('longevity')) + '</span><span>' + p.longevity + '%</span></div>' +
          '<div class="meter-bar"><div class="meter-fill" style="width:' + p.longevity + '%"></div></div>' +
        '</div>' +
        '<div class="meter-row">' +
          '<div class="meter-label"><span>' + escapeHtml(t('sillage')) + '</span><span>' + p.sillage + '%</span></div>' +
          '<div class="meter-bar"><div class="meter-fill" style="width:' + p.sillage + '%"></div></div>' +
        '</div>' +
      '</div>';

    body.querySelectorAll('.vol-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.selectedVolume = btn.getAttribute('data-vol');
        renderProductModal();
      });
    });

    document.getElementById('modalAddBtn').addEventListener('click', function () {
      var qty = Math.max(1, parseInt(document.getElementById('modalQtyInput').value, 10) || 1);
      addToCart(p.id, state.selectedVolume, qty);
      closeModal('productModalOverlay');
      openCart();
    });
  }

  /* ========================================================================
     Wishlist Modal
     ======================================================================== */
  function openWishlistModal() {
    var data = Store.getData();
    var wishIds = Store.getWishlist();
    var items = (data.products || []).filter(function (p) { return wishIds.indexOf(p.id) !== -1; });
    var body = document.getElementById('wishlistModalBody');

    if (!items.length) {
      body.innerHTML = '<p style="color:var(--text-muted); text-align:center; padding:1.5rem 0;">' + escapeHtml(t('wishlistEmpty')) + '</p>';
    } else {
      body.innerHTML = items.map(function (p) {
        return '<div class="cart-item" style="margin-bottom:0.65rem;">' +
          '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" />' +
          '<div class="cart-item-info">' +
            '<strong>' + escapeHtml(p.name) + '</strong>' +
            '<div style="font-size:0.82rem; color:var(--text-muted);">' + escapeHtml(Store.formatPrice(p.variants['50ml'].price)) + '</div>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-wish-open="' + escapeHtml(p.id) + '">Voir</button>' +
        '</div>';
      }).join('');

      body.querySelectorAll('[data-wish-open]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          closeModal('wishlistModalOverlay');
          openProductModal(btn.getAttribute('data-wish-open'));
        });
      });
    }

    document.getElementById('wishlistModalOverlay').classList.add('open');
  }

  /* ========================================================================
     Cart & Promo Code
     ======================================================================== */
  function addToCart(productId, volume, qty) {
    var data = Store.getData();
    var product = data.products.find(function (p) { return p.id === productId; });
    if (!product || !product.variants[volume]) return;
    var stock = product.variants[volume].stock;
    if (window.NexusSocialPixel && stock > 0) {
      window.NexusSocialPixel.trackAddToCart({ id: product.id, name: product.name }, qty, product.variants[volume].price);
    }
    if (stock <= 0) {
      showToast(t('outOfStock'));
      return;
    }

    var cart = Store.getCart();
    var existing = cart.find(function (item) {
      return item.productId === productId && item.volume === volume;
    });
    if (existing) {
      existing.qty = Math.min(stock, existing.qty + qty);
    } else {
      cart.push({
        productId: product.id,
        name: product.name,
        image: product.image,
        volume: volume,
        price: product.variants[volume].price,
        qty: Math.min(stock, qty)
      });
    }
    Store.saveCart(cart);
    renderCart();
    showToast(product.name + ' (' + volume + ') + ' + qty);
  }

  function updateCartQty(idx, delta) {
    var cart = Store.getCart();
    if (!cart[idx]) return;
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) cart.splice(idx, 1);
    Store.saveCart(cart);
    renderCart();
  }

  function renderCart() {
    var cart = Store.getCart();
    var totalCount = cart.reduce(function (sum, it) { return sum + it.qty; }, 0);
    document.getElementById('cartCountBadge').textContent = totalCount;

    var listEl = document.getElementById('cartItemsList');
    var footerEl = document.getElementById('cartFooter');

    if (!cart.length) {
      listEl.innerHTML = '<div style="text-align:center; padding:3rem 1rem; color:var(--text-muted);">' + escapeHtml(t('cartEmpty')) + '</div>';
      footerEl.innerHTML = '';
      return;
    }

    listEl.innerHTML = cart.map(function (item, idx) {
      return '<div class="cart-item">' +
        '<img src="' + escapeHtml(item.image) + '" alt="' + escapeHtml(item.name) + '" />' +
        '<div class="cart-item-info">' +
          '<strong style="display:block; font-size:0.94rem;">' + escapeHtml(item.name) + '</strong>' +
          '<small style="color:var(--text-muted);">' + escapeHtml(item.volume) + ' • ' + escapeHtml(Store.formatPrice(item.price)) + '</small>' +
          '<div style="margin-top:0.45rem; display:flex; align-items:center; justify-content:space-between;">' +
            '<div class="qty-control">' +
              '<button type="button" data-qty-idx="' + idx + '" data-delta="-1">−</button>' +
              '<span>' + item.qty + '</span>' +
              '<button type="button" data-qty-idx="' + idx + '" data-delta="1">+</button>' +
            '</div>' +
            '<button type="button" class="btn-ghost" data-remove-idx="' + idx + '" style="padding:4px;">' + Icons.trash + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    var subtotal = cart.reduce(function (sum, it) { return sum + it.price * it.qty; }, 0);
    var promoResult = state.appliedPromoCode ? Store.validatePromo(state.appliedPromoCode, subtotal) : null;
    if (state.appliedPromoCode && !promoResult) state.appliedPromoCode = null;
    var discount = promoResult ? promoResult.discount : 0;
    var netTotal = Math.max(0, subtotal - discount);

    footerEl.innerHTML =
      '<div class="promo-row">' +
        '<input type="text" class="input" id="promoInput" value="' + escapeHtml(state.appliedPromoCode || '') + '" placeholder="' + escapeHtml(t('promoPlaceholder')) + '" />' +
        '<button type="button" class="btn btn-outline btn-sm" id="applyPromoBtn">' + escapeHtml(t('applyPromo')) + '</button>' +
      '</div>' +
      '<div class="summary-line"><span>' + escapeHtml(t('subtotal')) + '</span><span>' + escapeHtml(Store.formatPrice(subtotal)) + '</span></div>' +
      (discount > 0 ? '<div class="summary-line" style="color:var(--success);"><span>' + escapeHtml(t('discount')) + ' (' + escapeHtml(state.appliedPromoCode) + ')</span><span>−' + escapeHtml(Store.formatPrice(discount)) + '</span></div>' : '') +
      '<div class="summary-line total"><span>' + escapeHtml(t('total')) + '</span><span>' + escapeHtml(Store.formatPrice(netTotal)) + '</span></div>' +
      '<button type="button" class="btn btn-primary" id="proceedCheckoutBtn">' + escapeHtml(t('proceedCheckout')) + '</button>';

    listEl.querySelectorAll('[data-qty-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        updateCartQty(parseInt(btn.dataset.qtyIdx, 10), parseInt(btn.dataset.delta, 10));
      });
    });
    listEl.querySelectorAll('[data-remove-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var c = Store.getCart();
        c.splice(parseInt(btn.dataset.removeIdx, 10), 1);
        Store.saveCart(c);
        renderCart();
      });
    });

    document.getElementById('applyPromoBtn').addEventListener('click', function () {
      var code = document.getElementById('promoInput').value.trim();
      var res = Store.validatePromo(code, subtotal);
      if (res) {
        state.appliedPromoCode = res.promo.code;
        showToast(t('promoApplied') + ': -' + Store.formatPrice(res.discount));
        renderCart();
      } else {
        state.appliedPromoCode = null;
        showToast(t('promoInvalid'));
        renderCart();
      }
    });

    document.getElementById('proceedCheckoutBtn').addEventListener('click', function () {
      closeCart();
      openCheckoutModal();
    });
  }

  /* ========================================================================
     58-Wilaya COD Checkout
     ======================================================================== */
  function openCheckoutModal() {
    if (!Store.getCart().length) return;
    renderCheckoutForm();
    document.getElementById('checkoutModalOverlay').classList.add('open');
  }

  function renderCheckoutForm() {
    var cart = Store.getCart();
    var subtotal = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    if (window.NexusSocialPixel) window.NexusSocialPixel.trackInitiateCheckout(cart, subtotal);
    var promoRes = state.appliedPromoCode ? Store.validatePromo(state.appliedPromoCode, subtotal) : null;
    var discount = promoRes ? promoRes.discount : 0;
    var shippingFee = Store.getShippingRate(state.selectedWilaya, state.deliveryType);
    var grandTotal = Math.max(0, subtotal - discount) + shippingFee;

    var wilayaOptions = WILAYAS.map(function (w) {
      var label = w.code + ' — ' + (state.lang === 'ar' ? w.ar : w.name);
      return '<option value="' + w.code + '" ' + (w.code === state.selectedWilaya ? 'selected' : '') + '>' + escapeHtml(label) + '</option>';
    }).join('');

    var selectedW = WILAYAS.find(function (w) { return w.code === state.selectedWilaya; }) || WILAYAS[15];
    var communeOptions = (selectedW.communes || []).map(function (c) {
      return '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>';
    }).join('') + '<option value="Autre">' + (state.lang === 'ar' ? 'بلدية أخرى' : 'Autre commune') + '</option>';

    var stopRate = Store.getShippingRate(state.selectedWilaya, 'stopdesk');
    var homeRate = Store.getShippingRate(state.selectedWilaya, 'home');

    var container = document.getElementById('checkoutModalContent');
    container.innerHTML =
      '<h3 style="font-family:var(--font-display); font-size:1.5rem; margin-bottom:1rem;">' + escapeHtml(t('checkoutTitle')) + '</h3>' +
      '<form id="codCheckoutForm" class="form-grid">' +
        '<div class="form-group">' +
          '<label>' + escapeHtml(t('fullName')) + '</label>' +
          '<input type="text" class="input" id="custName" required />' +
        '</div>' +
        '<div class="form-group">' +
          '<label>' + escapeHtml(t('phone')) + '</label>' +
          '<input type="tel" class="input" id="custPhone" placeholder="05XX XX XX XX" required pattern="[0-9+\\s-]{9,15}" />' +
        '</div>' +
        '<div class="form-group">' +
          '<label>' + escapeHtml(t('wilaya')) + '</label>' +
          '<select class="select" id="custWilaya" required>' + wilayaOptions + '</select>' +
        '</div>' +
        '<div class="form-group">' +
          '<label>' + escapeHtml(t('commune')) + '</label>' +
          '<select class="select" id="custCommune" required>' + communeOptions + '</select>' +
        '</div>' +
        '<div class="form-group full">' +
          '<label>' + escapeHtml(t('deliveryMethod')) + '</label>' +
          '<div class="delivery-toggle">' +
            '<button type="button" class="delivery-option ' + (state.deliveryType === 'stopdesk' ? 'active' : '') + '" data-deliv="stopdesk">' +
              '<strong style="display:block; font-size:0.88rem;">' + escapeHtml(t('stopDesk')) + '</strong>' +
              '<small style="color:var(--accent-dark); font-weight:600;">' + escapeHtml(Store.formatPrice(stopRate)) + '</small>' +
            '</button>' +
            '<button type="button" class="delivery-option ' + (state.deliveryType === 'home' ? 'active' : '') + '" data-deliv="home">' +
              '<strong style="display:block; font-size:0.88rem;">' + escapeHtml(t('homeDelivery')) + '</strong>' +
              '<small style="color:var(--accent-dark); font-weight:600;">' + escapeHtml(Store.formatPrice(homeRate)) + '</small>' +
            '</button>' +
          '</div>' +
        '</div>' +
        '<div class="form-group full">' +
          '<label>' + escapeHtml(t('address')) + '</label>' +
          '<input type="text" class="input" id="custAddress" placeholder="' + escapeHtml(t('addressPlaceholder')) + '" ' + (state.deliveryType === 'home' ? 'required' : '') + ' />' +
        '</div>' +
        '<div class="form-group full">' +
          '<label>' + escapeHtml(t('orderNotes')) + '</label>' +
          '<input type="text" class="input" id="custNotes" />' +
        '</div>' +
        '<div class="form-group full" style="background:var(--bg-secondary); padding:0.9rem; border-radius:var(--radius-sm); border:1px solid var(--border); gap:0.4rem;">' +
          '<div class="summary-line"><span>' + escapeHtml(t('subtotal')) + '</span><span>' + escapeHtml(Store.formatPrice(subtotal)) + '</span></div>' +
          (discount > 0 ? '<div class="summary-line" style="color:var(--success);"><span>' + escapeHtml(t('discount')) + '</span><span>−' + escapeHtml(Store.formatPrice(discount)) + '</span></div>' : '') +
          '<div class="summary-line"><span>' + escapeHtml(t('shipping')) + '</span><span>' + escapeHtml(Store.formatPrice(shippingFee)) + '</span></div>' +
          '<div class="summary-line total"><span>' + escapeHtml(t('total')) + '</span><span>' + escapeHtml(Store.formatPrice(grandTotal)) + '</span></div>' +
        '</div>' +
        '<div class="form-group full">' +
          '<button type="submit" class="btn btn-primary">' + escapeHtml(t('placeOrder')) + '</button>' +
        '</div>' +
      '</form>';

    document.getElementById('custWilaya').addEventListener('change', function (e) {
      state.selectedWilaya = e.target.value;
      renderCheckoutForm();
    });

    container.querySelectorAll('[data-deliv]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.deliveryType = btn.getAttribute('data-deliv');
        renderCheckoutForm();
      });
    });

    document.getElementById('codCheckoutForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var wilayaObj = WILAYAS.find(function (w) { return w.code === state.selectedWilaya; });
      var order = Store.placeOrder({
        customer: {
          name: document.getElementById('custName').value.trim(),
          phone: document.getElementById('custPhone').value.trim(),
          wilayaCode: state.selectedWilaya,
          wilayaName: wilayaObj ? wilayaObj.name : state.selectedWilaya,
          commune: document.getElementById('custCommune').value,
          address: document.getElementById('custAddress').value.trim() || (state.deliveryType === 'stopdesk' ? 'Stop-Desk' : '')
        },
        deliveryType: state.deliveryType,
        shippingFee: shippingFee,
        promoCode: promoRes ? promoRes.promo.code : null,
        discount: discount,
        subtotal: subtotal,
        total: grandTotal,
        items: cart.map(function (it) {
          return {
            productId: it.productId,
            name: it.name,
            volume: it.volume,
            price: it.price,
            qty: it.qty
          };
        }),
        notes: document.getElementById('custNotes').value.trim()
      });

      state.appliedPromoCode = null;
      renderCart();
      renderCatalog();
      if (window.NexusSocialPixel) window.NexusSocialPixel.trackPurchase(order.id, order.items, order.total);
      renderOrderConfirmation(order);
    });
  }

  function renderOrderConfirmation(order) {
    var container = document.getElementById('checkoutModalContent');
    container.innerHTML =
      '<div style="text-align:center; padding:1rem 0;">' +
        '<div style="width:56px; height:56px; margin:0 auto 1rem; border-radius:50%; background:rgba(63,125,82,0.14); color:var(--success); display:flex; align-items:center; justify-content:center;">' + Icons.check + '</div>' +
        '<h3 style="font-family:var(--font-display); font-size:1.6rem; margin-bottom:0.4rem;">' + escapeHtml(t('orderSuccessTitle')) + '</h3>' +
        '<p style="color:var(--text-secondary); margin-bottom:1.2rem;">' + escapeHtml(t('orderSuccessDesc')) + '</p>' +
        '<div style="background:var(--bg-secondary); border:1px solid var(--accent); border-radius:var(--radius-sm); padding:1rem; margin-bottom:1.2rem;">' +
          '<small style="color:var(--text-muted); display:block;">' + escapeHtml(t('orderIdLabel')) + '</small>' +
          '<strong style="font-size:1.25rem; letter-spacing:0.08em;">' + escapeHtml(order.id) + '</strong>' +
          '<div style="margin-top:0.45rem; font-size:0.88rem; color:var(--text-secondary);">' +
            escapeHtml(order.customer.wilayaName) + ' (' + escapeHtml(order.customer.commune) + ') • ' + escapeHtml(Store.formatPrice(order.total)) +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" id="doneOrderBtn">OK</button>' +
      '</div>';

    document.getElementById('doneOrderBtn').addEventListener('click', function () {
      closeModal('checkoutModalOverlay');
    });
  }

  /* ========================================================================
     Order Tracking
     ======================================================================== */
  function openTrackModal() {
    document.getElementById('trackOrderResult').innerHTML = '';
    document.getElementById('trackModalOverlay').classList.add('open');
  }

  function handleTrackSubmit(e) {
    e.preventDefault();
    var q = document.getElementById('trackQueryInput').value.trim().toLowerCase();
    var data = Store.getData();
    var matches = (data.orders || []).filter(function (o) {
      return o.id.toLowerCase() === q || (o.customer && o.customer.phone && o.customer.phone.replace(/\s+/g, '') === q.replace(/\s+/g, ''));
    });

    var resEl = document.getElementById('trackOrderResult');
    if (!matches.length) {
      resEl.innerHTML = '<p style="color:var(--text-muted);">' + escapeHtml(t('trackNotFound')) + '</p>';
      return;
    }

    resEl.innerHTML = matches.map(function (o) {
      var badgeClass = o.status === 'Delivered' ? 'badge-success' : (o.status === 'Cancelled' ? 'badge-danger' : 'badge-warning');
      return '<div style="background:var(--bg-secondary); border:1px solid var(--border); border-radius:var(--radius-sm); padding:1rem; margin-bottom:0.75rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.45rem;">' +
          '<strong>' + escapeHtml(o.id) + '</strong>' +
          '<span class="badge ' + badgeClass + '">' + escapeHtml(o.status) + '</span>' +
        '</div>' +
        '<div style="font-size:0.85rem; color:var(--text-secondary);">' +
          escapeHtml(o.customer.name) + ' • ' + escapeHtml(o.customer.wilayaName) + ' (' + escapeHtml(o.deliveryType) + ')' +
        '</div>' +
        '<div style="font-size:0.9rem; font-weight:700; margin-top:0.35rem;">' +
          escapeHtml(Store.formatPrice(o.total)) +
        '</div>' +
      '</div>';
    }).join('');
  }

  function openCart() {
    renderCart();
    document.getElementById('cartDrawerOverlay').classList.add('open');
  }

  function closeCart() {
    document.getElementById('cartDrawerOverlay').classList.remove('open');
  }

  function closeModal(id) {
    document.getElementById(id).classList.remove('open');
  }

  function initIcons() {
    document.getElementById('cartIconSlot').innerHTML = Icons.bag;
    document.getElementById('wishlistIconSlot').innerHTML = Icons.heart;
    document.getElementById('searchIconSlot').innerHTML = Icons.search;
    document.getElementById('closeProductModal').innerHTML = Icons.close;
    document.getElementById('closeWishlistModal').innerHTML = Icons.close;
    document.getElementById('closeCartBtn').innerHTML = Icons.close;
    document.getElementById('closeCheckoutModal').innerHTML = Icons.close;
    document.getElementById('closeTrackModal').innerHTML = Icons.close;
    document.getElementById('savoirIcon1').innerHTML = Icons.sparkles;
    document.getElementById('savoirIcon2').innerHTML = Icons.truck;
    document.getElementById('savoirIcon3').innerHTML = Icons.shield;
  }

  function bindEvents() {
    document.getElementById('themeToggle').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { applyLang(btn.dataset.lang); });
    });

    document.getElementById('familyFilters').addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-pill');
      if (!btn) return;
      state.categoryFilter = btn.dataset.filter;
      document.querySelectorAll('.filter-pill').forEach(function (p) {
        p.classList.toggle('active', p === btn);
      });
      renderCatalog();
    });

    document.getElementById('catalogSearch').addEventListener('input', function (e) {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('openWishlistBtn').addEventListener('click', openWishlistModal);
    document.getElementById('closeWishlistModal').addEventListener('click', function () { closeModal('wishlistModalOverlay'); });

    document.getElementById('openCartBtn').addEventListener('click', openCart);
    document.getElementById('closeCartBtn').addEventListener('click', closeCart);
    document.getElementById('cartDrawerOverlay').addEventListener('click', function (e) {
      if (e.target === this) closeCart();
    });

    document.getElementById('closeProductModal').addEventListener('click', function () { closeModal('productModalOverlay'); });
    document.getElementById('closeCheckoutModal').addEventListener('click', function () { closeModal('checkoutModalOverlay'); });
    document.getElementById('closeTrackModal').addEventListener('click', function () { closeModal('trackModalOverlay'); });

    ['productModalOverlay', 'wishlistModalOverlay', 'checkoutModalOverlay', 'trackModalOverlay'].forEach(function (id) {
      document.getElementById(id).addEventListener('click', function (e) {
        if (e.target === this) closeModal(id);
      });
    });

    document.getElementById('openTrackBtn').addEventListener('click', openTrackModal);
    document.getElementById('footerTrackBtn').addEventListener('click', openTrackModal);
    document.getElementById('trackOrderForm').addEventListener('submit', handleTrackSubmit);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initIcons();
    applyTheme(state.theme);
    updateWishlistBadge();
    bindEvents();
    Store.hydrateFromJsonIfEmpty(function () {
      applyLang(state.lang);
      observeReveals();
      if (window.NexusSocialPixel) {
        var storeData = Store.getData();
        window.NexusSocialPixel.syncSettings(storeData.settings || {});
        window.NexusSocialPixel.handleDeepLink(storeData.products || [], openProductModal);
      }
    });
  });
})();
