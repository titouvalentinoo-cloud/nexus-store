(function (global) {
  'use strict';

  const I18N = {
    ar: {
      nx_back: '← العودة للقوالب',
      nx_choose: 'اختر صفحة الهبوط',
      thumb_size_guide: 'دليل المقاسات',
      lbl_color: 'اللون',
      lbl_size: 'المقاس',
      bundles_heading: 'اختر العرض',
      bundle_1: 'اشري واحد',
      bundle_2: 'اشري زوج',
      bundle_3: 'اشري ثلاثة',
      badge_best: 'أفضل عرض',
      cur_da: 'دج',
      piece_lbl: 'القطعة',
      form_heading: 'املأ الاستمارة للطلب',
      lbl_name: 'الاسم واللقب',
      ph_name: 'أدخل اسمك الكامل',
      err_name: 'يرجى إدخال الاسم واللقب',
      lbl_phone: 'رقم الهاتف',
      err_phone: 'رقم هاتف جزائري غير صالح (10 أرقام تبدأ بـ 05/06/07)',
      lbl_wilaya: 'اختر ولايتك',
      opt_choose_wilaya: 'اختر الولاية...',
      err_wilaya: 'يرجى اختيار الولاية',
      lbl_commune: 'اختر البلدية',
      opt_choose_commune: 'اختر البلدية...',
      err_commune: 'يرجى اختيار البلدية',
      lbl_delivery_type: 'نوع التوصيل',
      del_home: 'للمنزل',
      del_desk: 'لمكتب التوصيل',
      promo_toggle: 'استخدام رمز ترويجي',
      promo_apply: 'تطبيق',
      promo_ok: '✓ تم تطبيق الخصم (10%)',
      promo_bad: 'الرمز غير صالح (جرّب NEXUS10)',
      bd_products: 'سعر المنتجات',
      bd_delivery: 'سعر التوصيل',
      bd_choose_wilaya: 'اختر الولاية',
      bd_discount: 'الخصم',
      bd_total: 'التكلفة الإجمالية',
      btn_order_now: 'اطلب الآن',
      btn_sending: 'جاري إرسال الطلب...',
      confirm_title: '✓ تم استلام طلبك بنجاح!',
      confirm_body: 'رقم الطلب: {id} — الإجمالي: {total}. سيتصل بك فريقنا لتأكيد التوصيل.',
      sg_title: 'دليل المقاسات',
      sg_col_size: 'المقاس',
      sg_col_height: 'الطول التقريبي (سم)',
      sg_col_weight: 'الوزن التقريبي (كغ)'
    },
    fr: {
      nx_back: '← Retour aux modèles',
      nx_choose: 'Choisir cette page',
      thumb_size_guide: 'Guide tailles',
      lbl_color: 'Couleur',
      lbl_size: 'Taille',
      bundles_heading: 'Choisissez votre offre',
      bundle_1: 'Acheter 1 pièce',
      bundle_2: 'Acheter 2 pièces',
      bundle_3: 'Acheter 3 pièces',
      badge_best: 'Meilleure offre',
      cur_da: 'DA',
      piece_lbl: 'Pièce',
      form_heading: 'Remplissez le formulaire pour commander',
      lbl_name: 'Nom et prénom',
      ph_name: 'Entrez votre nom complet',
      err_name: 'Veuillez entrer votre nom complet',
      lbl_phone: 'Numéro de téléphone',
      err_phone: 'Numéro algérien invalide (10 chiffres commençant par 05/06/07)',
      lbl_wilaya: 'Choisissez votre wilaya',
      opt_choose_wilaya: 'Choisir la wilaya...',
      err_wilaya: 'Veuillez choisir une wilaya',
      lbl_commune: 'Choisissez la commune',
      opt_choose_commune: 'Choisir la commune...',
      err_commune: 'Veuillez choisir une commune',
      lbl_delivery_type: 'Mode de livraison',
      del_home: 'À domicile',
      del_desk: 'Stop-desk (Bureau)',
      promo_toggle: 'Utiliser un code promo',
      promo_apply: 'Appliquer',
      promo_ok: '✓ Code appliqué (-10 %)',
      promo_bad: 'Code invalide (essayez NEXUS10)',
      bd_products: 'Prix des produits',
      bd_delivery: 'Frais de livraison',
      bd_choose_wilaya: 'Choisir la wilaya',
      bd_discount: 'Remise',
      bd_total: 'Total à payer',
      btn_order_now: 'Commander maintenant',
      btn_sending: 'Envoi en cours...',
      confirm_title: '✓ Commande enregistrée avec succès !',
      confirm_body: 'Commande : {id} — Total : {total}. Notre équipe vous appellera pour confirmer.',
      sg_title: 'Guide des tailles',
      sg_col_size: 'Taille',
      sg_col_height: 'Taille approx. (cm)',
      sg_col_weight: 'Poids approx. (kg)'
    },
    en: {
      nx_back: '← Back to Templates',
      nx_choose: 'Choose This Page',
      thumb_size_guide: 'Size Guide',
      lbl_color: 'Color',
      lbl_size: 'Size',
      bundles_heading: 'Choose Your Offer',
      bundle_1: 'Buy 1 Piece',
      bundle_2: 'Buy 2 Pieces',
      bundle_3: 'Buy 3 Pieces',
      badge_best: 'Best Offer',
      cur_da: 'DA',
      piece_lbl: 'Piece',
      form_heading: 'Fill the Form to Order',
      lbl_name: 'Full Name',
      ph_name: 'Enter your full name',
      err_name: 'Please enter your full name',
      lbl_phone: 'Phone Number',
      err_phone: 'Invalid Algerian phone (10 digits starting with 05/06/07)',
      lbl_wilaya: 'Select Wilaya',
      opt_choose_wilaya: 'Choose wilaya...',
      err_wilaya: 'Please select a wilaya',
      lbl_commune: 'Select Commune',
      opt_choose_commune: 'Choose commune...',
      err_commune: 'Please select a commune',
      lbl_delivery_type: 'Delivery Type',
      del_home: 'Home Delivery',
      del_desk: 'Stop-Desk',
      promo_toggle: 'Use a promo code',
      promo_apply: 'Apply',
      promo_ok: '✓ Discount applied (10% off)',
      promo_bad: 'Invalid code (try NEXUS10)',
      bd_products: 'Products Subtotal',
      bd_delivery: 'Delivery Fee',
      bd_choose_wilaya: 'Select wilaya',
      bd_discount: 'Discount',
      bd_total: 'Total Cost',
      btn_order_now: 'Order Now',
      btn_sending: 'Submitting order...',
      confirm_title: '✓ Order Received Successfully!',
      confirm_body: 'Order ID: {id} — Total: {total}. Our team will call to confirm delivery.',
      sg_title: 'Size Guide',
      sg_col_size: 'Size',
      sg_col_height: 'Approx. Height (cm)',
      sg_col_weight: 'Approx. Weight (kg)'
    }
  };

  let currentLang = 'ar';
  let activeColor = 'noir';
  let activeSize = 'M';
  let activeQty = 1;
  let slideIdx = 0;
  let deliveryType = 'home';
  let selectedWilayaCode = '';
  let activePromoCode = '';
  let activePromoRate = 0;
  let isSubmitting = false;
  let checkoutTracked = false;
  let pieceVariants = [{ piece: 1, color: 'noir', size: 'M' }];

  function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ar[key] || key;
  }

  function colorObj(key) {
    return global.COD_CONFIG.product.colors.find(c => c.key === key) || global.COD_CONFIG.product.colors[0];
  }

  function colorLabel(key) {
    const c = colorObj(key);
    return currentLang === 'ar' ? c.labelAr : (currentLang === 'fr' ? c.labelFr : c.labelEn);
  }

  function formatCur(val) {
    return `${val} ${t('cur_da')}`;
  }

  function setLang(lang) {
    if (!I18N[lang]) lang = 'ar';
    currentLang = lang;
    try { localStorage.setItem('nexus_lang', lang); } catch (_) {}
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('.nx-lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
      const k = el.getAttribute('data-i18n-ph');
      if (I18N[lang][k]) el.placeholder = I18N[lang][k];
    });

    document.getElementById('activeColorLabel').textContent = colorLabel(activeColor);
    populateWilayas();
    renderPieces();
    updatePriceBreakdown();
  }

  function updateCarousel() {
    const track = document.getElementById('carouselTrack');
    const dirSign = document.documentElement.dir === 'rtl' ? 1 : -1;
    if (track) track.style.transform = `translateX(${slideIdx * 100 * dirSign}%)`;
    document.querySelectorAll('#thumbStrip .thumb-btn').forEach((btn, i) => {
      if (i < 3) btn.classList.toggle('active', i === slideIdx);
    });
  }

  function stepSlide(delta) {
    const total = global.COD_CONFIG.product.colors.length;
    slideIdx = (slideIdx + delta + total) % total;
    const c = global.COD_CONFIG.product.colors[slideIdx];
    if (c) selectColor(c.key);
  }

  function selectColor(key) {
    const idx = global.COD_CONFIG.product.colors.findIndex(c => c.key === key);
    if (idx === -1) return;
    activeColor = key;
    slideIdx = idx;
    document.querySelectorAll('#swatchRow .swatch-btn').forEach(b => b.classList.toggle('active', b.dataset.color === key));
    document.getElementById('activeColorLabel').textContent = colorLabel(key);
    if (pieceVariants[0]) pieceVariants[0].color = key;
    updateCarousel();
    renderPieces();
  }

  function selectSize(size) {
    activeSize = size;
    document.querySelectorAll('#sizeRow .size-btn').forEach(b => b.classList.toggle('active', b.dataset.size === size));
    document.getElementById('activeSizeLabel').textContent = size;
    if (pieceVariants[0]) pieceVariants[0].size = size;
    renderPieces();
  }

  function selectBundle(qty) {
    activeQty = qty;
    document.querySelectorAll('#bundleList .bundle-card').forEach(c => {
      c.classList.toggle('active', Number(c.dataset.qty) === qty);
    });
    const next = [];
    for (let i = 0; i < qty; i++) {
      if (pieceVariants[i]) {
        next.push({ piece: i + 1, color: pieceVariants[i].color, size: pieceVariants[i].size });
      } else {
        next.push({ piece: i + 1, color: activeColor, size: activeSize });
      }
    }
    next[0] = { piece: 1, color: activeColor, size: activeSize };
    pieceVariants = next;
    renderPieces();
    updatePriceBreakdown();
  }

  function renderPieces() {
    const wrap = document.getElementById('piecesWrap');
    if (!wrap) return;
    if (activeQty <= 1) {
      wrap.innerHTML = '';
      return;
    }
    const colors = global.COD_CONFIG.product.colors;
    const sizes = global.COD_CONFIG.product.sizes;
    wrap.innerHTML = pieceVariants.map((p, idx) => `
      <div class="piece-card">
        <div class="piece-title">${t('piece_lbl')} ${idx + 1}</div>
        <div class="piece-controls">
          <select class="piece-select" onchange="updatePiece(${idx}, 'color', this.value)" aria-label="Piece ${idx + 1} Color">
            ${colors.map(c => `<option value="${c.key}" ${p.color === c.key ? 'selected' : ''}>${colorLabel(c.key)}</option>`).join('')}
          </select>
          <select class="piece-select" onchange="updatePiece(${idx}, 'size', this.value)" aria-label="Piece ${idx + 1} Size">
            ${sizes.map(s => `<option value="${s}" ${p.size === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
      </div>
    `).join('');
  }

  function updatePiece(idx, field, val) {
    if (!pieceVariants[idx]) return;
    pieceVariants[idx][field] = val;
    if (idx === 0) {
      if (field === 'color') selectColor(val);
      if (field === 'size') selectSize(val);
    }
  }

  function populateWilayas() {
    const sel = document.getElementById('wilayaSelect');
    if (!sel || !Array.isArray(global.WILAYAS_69)) return;
    const prev = sel.value;
    sel.innerHTML = `<option value="">${t('opt_choose_wilaya')}</option>` + global.WILAYAS_69.map(w =>
      `<option value="${w.code}">${currentLang === 'ar' ? w.ar : w.fr}</option>`
    ).join('');
    if (prev) sel.value = prev;
  }

  function onWilayaChange() {
    selectedWilayaCode = document.getElementById('wilayaSelect').value;
    const comSel = document.getElementById('communeSelect');
    const w = global.WILAYAS_69.find(x => x.code === selectedWilayaCode);
    if (!w) {
      comSel.innerHTML = `<option value="">${t('opt_choose_commune')}</option>`;
    } else {
      comSel.innerHTML = `<option value="">${t('opt_choose_commune')}</option>` +
        w.communes.map(c => `<option value="${c}">${c}</option>`).join('');
    }
    document.getElementById('errWilaya').classList.remove('visible');
    updatePriceBreakdown();
  }

  function selectDelivery(type) {
    deliveryType = type;
    document.getElementById('delOptHome').classList.toggle('active', type === 'home');
    document.getElementById('delOptDesk').classList.toggle('active', type === 'desk');
    updatePriceBreakdown();
  }

  function togglePromoBox() {
    document.getElementById('promoBox').classList.toggle('open');
  }

  function applyPromoCode() {
    const code = (document.getElementById('promoInput').value || '').trim().toUpperCase();
    const msgEl = document.getElementById('promoMsg');
    const rate = global.COD_CONFIG.promoCodes[code];
    if (rate) {
      activePromoCode = code;
      activePromoRate = rate;
      msgEl.style.color = '#059669';
      msgEl.textContent = t('promo_ok');
    } else {
      activePromoCode = '';
      activePromoRate = 0;
      msgEl.style.color = '#DC2626';
      msgEl.textContent = t('promo_bad');
    }
    updatePriceBreakdown();
  }

  function calcTotals() {
    const bundle = global.COD_CONFIG.product.bundles.find(b => b.qty === activeQty) || global.COD_CONFIG.product.bundles[0];
    const subtotal = bundle.price;
    const discount = activePromoRate > 0 ? Math.round(subtotal * activePromoRate) : 0;
    const w = global.WILAYAS_69.find(x => x.code === selectedWilayaCode);
    const deliveryFee = w ? (deliveryType === 'desk' ? w.desk : w.home) : null;
    const total = subtotal - discount + (deliveryFee || 0);
    return { subtotal, discount, deliveryFee, total };
  }

  function updatePriceBreakdown() {
    const { subtotal, discount, deliveryFee, total } = calcTotals();
    document.getElementById('bdProducts').textContent = formatCur(subtotal);
    document.getElementById('bdDelivery').textContent = deliveryFee === null ? t('bd_choose_wilaya') : formatCur(deliveryFee);
    const dRow = document.getElementById('bdDiscountRow');
    if (discount > 0) {
      dRow.style.display = 'flex';
      document.getElementById('bdDiscount').textContent = `-${formatCur(discount)}`;
    } else {
      dRow.style.display = 'none';
    }
    document.getElementById('bdTotal').textContent = formatCur(total);
  }

  function onFormFocus() {
    if (checkoutTracked) return;
    checkoutTracked = true;
    const { total } = calcTotals();
    global.COD_PIXEL.trackInitiateCheckout({
      id: global.COD_CONFIG.product.id,
      qty: activeQty,
      value: total
    });
  }

  function scrollToSizeGuide() {
    const el = document.getElementById('sizeGuideSection');
    if (!el) return;
    if (global.__codLenis && typeof global.__codLenis.scrollTo === 'function') {
      global.__codLenis.scrollTo(el, { offset: -54 });
    } else {
      el.scrollIntoView({ behavior: 'auto', block: 'start' });
    }
  }

  async function submitCodOrder(e) {
    e.preventDefault();
    if (isSubmitting) return;

    const name = (document.getElementById('custName').value || '').trim();
    const phone = (document.getElementById('custPhone').value || '').replace(/\s+/g, '').trim();
    const wilayaCode = document.getElementById('wilayaSelect').value;
    const commune = document.getElementById('communeSelect').value;

    const validPhone = /^0[567]\d{8}$/.test(phone);
    document.getElementById('errName').classList.toggle('visible', !name);
    document.getElementById('errPhone').classList.toggle('visible', !validPhone);
    document.getElementById('errWilaya').classList.toggle('visible', !wilayaCode);
    document.getElementById('errCommune').classList.toggle('visible', !commune);

    if (!name || !validPhone || !wilayaCode || !commune) return;

    isSubmitting = true;
    const btn = document.getElementById('submitOrderBtn');
    const btnTxt = document.getElementById('submitBtnText');
    btn.disabled = true;
    btn.classList.add('loading');
    btnTxt.textContent = t('btn_sending');

    const { subtotal, discount, deliveryFee, total } = calcTotals();
    const w = global.WILAYAS_69.find(x => x.code === wilayaCode);
    const wilayaLabel = w ? w.fr : wilayaCode;
    const variantsPayload = pieceVariants.map(p => ({
      piece: p.piece,
      color: colorObj(p.color).labelEn,
      size: p.size
    }));

    const orderPayload = {
      orderId: 'NX-' + Date.now(),
      timestamp: new Date().toISOString(),
      source: 'cod-landing-demo',
      plan: 'COD Landing Page — 35,000 DA',
      template: global.COD_CONFIG.product.name,
      storeName: global.COD_CONFIG.product.name,
      productType: 'COD Landing Page (1 Product)',
      contactName: name,
      phone,
      wilaya: wilayaLabel,
      commune,
      deliveryType: deliveryType === 'desk' ? 'Stop-desk' : 'Home',
      bundleTier: `${activeQty}x`,
      variants: variantsPayload,
      promoCode: activePromoCode || '',
      subtotal,
      discount,
      deliveryFee: deliveryFee || 0,
      total,
      lang: currentLang,
      package: `COD Landing Page (${activeQty}x ${global.COD_CONFIG.product.name})`,
      deliveryOptions: [deliveryType === 'desk' ? 'Stop-desk' : 'Home'],
      status: 'Pending'
    };

    let saved = orderPayload;
    if (global.NexusFirebaseOrders && typeof global.NexusFirebaseOrders.saveOrder === 'function') {
      saved = await global.NexusFirebaseOrders.saveOrder(orderPayload);
    }

    global.COD_PIXEL.trackPurchase({
      id: global.COD_CONFIG.product.id,
      qty: activeQty,
      total
    });

    btn.classList.remove('loading');
    btnTxt.textContent = t('btn_order_now');
    btn.disabled = false;
    isSubmitting = false;

    const modal = document.getElementById('confirmModal');
    document.getElementById('confirmBody').textContent = t('confirm_body')
      .replace('{id}', saved.orderId)
      .replace('{total}', formatCur(total));
    modal.classList.add('open');
    document.getElementById('codOrderForm').reset();
    selectedWilayaCode = '';
    onWilayaChange();
    activePromoCode = '';
    activePromoRate = 0;
    document.getElementById('promoMsg').textContent = '';
    updatePriceBreakdown();
  }

  function initTouchSwipe() {
    const track = document.getElementById('carouselTrack');
    if (!track) return;
    let startX = 0;
    track.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) {
        const isRtl = document.documentElement.dir === 'rtl';
        stepSlide((dx < 0 ? 1 : -1) * (isRtl ? -1 : 1));
      }
    }, { passive: true });
  }

  (function init() {
    const cfg = global.COD_CONFIG;
    if (!cfg.enableBundles) document.getElementById('bundlesSection').style.display = 'none';
    if (!cfg.enableSizeGuide) {
      document.getElementById('sizeGuideSection').style.display = 'none';
      document.getElementById('sizeGuideThumbBtn').style.display = 'none';
    }
    if (!cfg.enablePromoCode) document.getElementById('promoWrap').style.display = 'none';

    let savedLang = 'ar';
    try { savedLang = localStorage.getItem('nexus_lang') || 'ar'; } catch (_) {}
    setLang(I18N[savedLang] ? savedLang : 'ar');
    initTouchSwipe();
    cfg && global.COD_PIXEL.init();
    global.COD_PIXEL.trackViewContent({
      id: cfg.product.id,
      name: cfg.product.name,
      value: cfg.product.price
    });
  })();

  global.setLang = setLang;
  global.stepSlide = stepSlide;
  global.selectColor = selectColor;
  global.selectSize = selectSize;
  global.selectBundle = selectBundle;
  global.updatePiece = updatePiece;
  global.onWilayaChange = onWilayaChange;
  global.selectDelivery = selectDelivery;
  global.togglePromoBox = togglePromoBox;
  global.applyPromoCode = applyPromoCode;
  global.onFormFocus = onFormFocus;
  global.scrollToSizeGuide = scrollToSizeGuide;
  global.submitCodOrder = submitCodOrder;
})(window);
