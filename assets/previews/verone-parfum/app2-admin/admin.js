/**
 * Vérone Admin Editor Dashboard (app2-admin)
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
    activeTab: 'overview',
    unlocked: false
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.fr;
    return dict[key] || (I18N.fr[key] || key);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(msg) {
    var container = document.getElementById('toastContainer');
    var el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(function () { el.remove(); }, 3000);
  }

  function applyTheme(theme) {
    state.theme = theme;
    Store.setTheme(theme);
    var btn = document.getElementById('adminThemeToggle');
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
    if (state.unlocked) renderAll();
  }

  function handlePinSubmit(e) {
    e.preventDefault();
    var entered = document.getElementById('pinInput').value.trim();
    var data = Store.getData();
    var expected = (data.settings && data.settings.adminPin) || '1234';
    if (entered === expected) {
      state.unlocked = true;
      document.getElementById('pinError').style.display = 'none';
      document.getElementById('pinScreen').style.display = 'none';
      document.getElementById('adminShell').style.display = 'grid';
      document.getElementById('pinInput').value = '';
      renderAll();
    } else {
      document.getElementById('pinError').style.display = 'block';
    }
  }

  function lockAdmin() {
    state.unlocked = false;
    document.getElementById('adminShell').style.display = 'none';
    document.getElementById('pinScreen').style.display = 'flex';
  }

  function switchTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.sidebar-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    document.querySelectorAll('.admin-tab').forEach(function (sec) {
      sec.style.display = sec.id === 'tab-' + tab ? 'block' : 'none';
    });
    var activeBtn = document.querySelector('.sidebar-btn[data-tab="' + tab + '"]');
    if (activeBtn) {
      document.getElementById('activeTabTitle').textContent = activeBtn.textContent;
    }
    renderAll();
  }

  function renderAll() {
    renderOverview();
    renderCatalogTable();
    renderOrdersTable();
    renderPromos();
    renderWilayaRates();
  }

  function renderOverview() {
    var data = Store.getData();
    var orders = data.orders || [];
    var pendingCount = orders.filter(function (o) { return o.status === 'Pending'; }).length;
    var revenue = orders.reduce(function (sum, o) {
      return o.status === 'Cancelled' ? sum : sum + (Number(o.total) || 0);
    }, 0);

    var lowStockItems = [];
    (data.products || []).forEach(function (p) {
      Object.keys(p.variants || {}).forEach(function (vol) {
        var st = p.variants[vol].stock;
        if (st <= 5) {
          lowStockItems.push({ name: p.name, volume: vol, stock: st });
        }
      });
    });

    document.getElementById('kpiGrid').innerHTML =
      '<div class="glass-card kpi-card"><small>' + escapeHtml(t('kpiOrders')) + '</small><strong>' + orders.length + '</strong></div>' +
      '<div class="glass-card kpi-card"><small>' + escapeHtml(t('kpiPending')) + '</small><strong>' + pendingCount + '</strong></div>' +
      '<div class="glass-card kpi-card"><small>' + escapeHtml(t('kpiRevenue')) + '</small><strong>' + escapeHtml(Store.formatPrice(revenue)) + '</strong></div>' +
      '<div class="glass-card kpi-card"><small>' + escapeHtml(t('kpiLowStock')) + '</small><strong style="color:' + (lowStockItems.length ? 'var(--warning)' : 'var(--success)') + ';">' + lowStockItems.length + '</strong></div>';

    var recentHtml = orders.slice(0, 5).map(function (o) {
      return '<div style="display:flex; justify-content:space-between; padding:0.55rem 0; border-bottom:1px solid var(--border); font-size:0.88rem;">' +
        '<span><strong>' + escapeHtml(o.id) + '</strong> — ' + escapeHtml(o.customer.name) + ' (' + escapeHtml(o.customer.wilayaName) + ')</span>' +
        '<span class="badge">' + escapeHtml(o.status) + ' • ' + escapeHtml(Store.formatPrice(o.total)) + '</span>' +
      '</div>';
    }).join('') || '<p style="color:var(--text-muted);">Aucune commande.</p>';

    var lowHtml = lowStockItems.map(function (item) {
      return '<span class="badge badge-warning" style="margin:0.25rem;">' + escapeHtml(item.name) + ' (' + item.volume + '): ' + item.stock + '</span>';
    }).join('') || '<span style="color:var(--success); font-size:0.88rem;">Tous les stocks sont bons (&gt; 5).</span>';

    document.getElementById('overviewLists').innerHTML =
      '<div style="margin-bottom:1.25rem;">' + recentHtml + '</div>' +
      '<h4 style="font-size:0.88rem; color:var(--text-secondary); margin-bottom:0.5rem;">Alertes Stock Faible (≤ 5)</h4>' +
      '<div>' + lowHtml + '</div>';
  }

  function renderCatalogTable() {
    var data = Store.getData();
    var q = (document.getElementById('adminCatalogSearch').value || '').toLowerCase();
    var rows = (data.products || []).filter(function (p) {
      return !q || p.name.toLowerCase().indexOf(q) !== -1;
    });

    document.getElementById('adminCatalogBody').innerHTML = rows.map(function (p) {
      var variantsSummary = ['50ml', '100ml', 'Sample'].map(function (v) {
        var info = p.variants && p.variants[v];
        return info ? '<div><small>' + v + ': <strong>' + Store.formatPrice(info.price) + '</strong> (' + info.stock + ')</small></div>' : '';
      }).join('');

      return '<tr>' +
        '<td><div style="display:flex; align-items:center; gap:0.7rem;">' +
          '<img class="admin-prod-thumb" src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.name) + '" />' +
          '<div><strong>' + escapeHtml(p.name) + '</strong>' + (p.badge ? ' <span class="badge badge-accent">' + escapeHtml(p.badge) + '</span>' : '') + '</div>' +
        '</div></td>' +
        '<td>' + escapeHtml(p.concentration) + '</td>' +
        '<td><span class="badge">' + escapeHtml(p.category) + '</span></td>' +
        '<td>' + variantsSummary + '</td>' +
        '<td>' +
          '<div style="display:flex; gap:0.4rem;">' +
            '<button type="button" class="btn btn-outline btn-sm" data-edit-prod="' + escapeHtml(p.id) + '">' + Icons.edit + '</button>' +
            '<button type="button" class="btn btn-danger btn-sm" data-del-prod="' + escapeHtml(p.id) + '">' + Icons.trash + '</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');

    document.querySelectorAll('[data-edit-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openPerfumeModal(btn.getAttribute('data-edit-prod'));
      });
    });
    document.querySelectorAll('[data-del-prod]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-del-prod');
        if (!confirm('Supprimer ce parfum ?')) return;
        var d = Store.getData();
        d.products = d.products.filter(function (p) { return p.id !== id; });
        Store.saveData(d);
        renderAll();
        showToast('Parfum supprimé.');
      });
    });
  }

  function openPerfumeModal(productId) {
    var data = Store.getData();
    var p = productId ? data.products.find(function (item) { return item.id === productId; }) : null;
    document.getElementById('perfumeModalTitle').textContent = p ? t('editPerfume') : t('addPerfume');
    document.getElementById('editPerfumeId').value = p ? p.id : '';
    document.getElementById('pName').value = p ? p.name : '';
    document.getElementById('pConc').value = p ? p.concentration : 'Extrait de Parfum';
    document.getElementById('pCategory').value = p ? p.category : 'Oud & Bois';
    document.getElementById('pBadge').value = p ? (p.badge || '') : '';
    document.getElementById('pSubtitle').value = p ? (p.subtitle.fr || p.subtitle.en || p.subtitle) : '';
    document.getElementById('pDesc').value = p ? (p.description.fr || p.description.en || p.description) : '';
    document.getElementById('pTopNotes').value = p ? (p.notes.top || []).join(', ') : '';
    document.getElementById('pHeartNotes').value = p ? (p.notes.heart || []).join(', ') : '';
    document.getElementById('pBaseNotes').value = p ? (p.notes.base || []).join(', ') : '';
    document.getElementById('pLongevity').value = p ? p.longevity : 90;
    document.getElementById('pSillage').value = p ? p.sillage : 85;
    document.getElementById('pImage').value = p ? p.image : '../assets/images/oud-imperial.jpg?v=2';
    document.getElementById('pFeatured').checked = !!(p && p.featured);

    var v = (p && p.variants) || {
      '50ml': { price: 14500, stock: 10 },
      '100ml': { price: 22900, stock: 6 },
      'Sample': { price: 2400, stock: 20 }
    };
    document.getElementById('v50p').value = (v['50ml'] && v['50ml'].price) || 14500;
    document.getElementById('v50s').value = (v['50ml'] && v['50ml'].stock) || 0;
    document.getElementById('v100p').value = (v['100ml'] && v['100ml'].price) || 22900;
    document.getElementById('v100s').value = (v['100ml'] && v['100ml'].stock) || 0;
    document.getElementById('vSampleP').value = (v['Sample'] && v['Sample'].price) || 2400;
    document.getElementById('vSampleS').value = (v['Sample'] && v['Sample'].stock) || 0;

    document.getElementById('perfumeModalOverlay').classList.add('open');
  }

  function handlePerfumeSave(e) {
    e.preventDefault();
    var data = Store.getData();
    var id = document.getElementById('editPerfumeId').value;
    var name = document.getElementById('pName').value.trim();
    var subtitleText = document.getElementById('pSubtitle').value.trim();
    var descText = document.getElementById('pDesc').value.trim();
    var isFeatured = document.getElementById('pFeatured').checked;

    var splitCsv = function (val) {
      return val.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    };

    if (isFeatured) {
      data.products.forEach(function (item) { item.featured = false; });
    }

    var payload = {
      id: id || ('vrn-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString().slice(-4)),
      name: name,
      badge: document.getElementById('pBadge').value.trim(),
      subtitle: { fr: subtitleText, en: subtitleText, ar: subtitleText },
      description: { fr: descText, en: descText, ar: descText },
      concentration: document.getElementById('pConc').value.trim(),
      category: document.getElementById('pCategory').value,
      featured: isFeatured,
      image: document.getElementById('pImage').value.trim() || '../assets/images/oud-imperial.jpg?v=2',
      longevity: Math.min(100, Math.max(10, parseInt(document.getElementById('pLongevity').value, 10) || 85)),
      sillage: Math.min(100, Math.max(10, parseInt(document.getElementById('pSillage').value, 10) || 80)),
      notes: {
        top: splitCsv(document.getElementById('pTopNotes').value),
        heart: splitCsv(document.getElementById('pHeartNotes').value),
        base: splitCsv(document.getElementById('pBaseNotes').value)
      },
      variants: {
        '50ml': { price: Number(document.getElementById('v50p').value), stock: Number(document.getElementById('v50s').value) },
        '100ml': { price: Number(document.getElementById('v100p').value), stock: Number(document.getElementById('v100s').value) },
        'Sample': { price: Number(document.getElementById('vSampleP').value), stock: Number(document.getElementById('vSampleS').value) }
      }
    };

    var idx = data.products.findIndex(function (p) { return p.id === id; });
    if (idx >= 0) {
      data.products[idx] = payload;
    } else {
      data.products.unshift(payload);
    }

    Store.saveData(data);
    document.getElementById('perfumeModalOverlay').classList.remove('open');
    renderAll();
    showToast('Parfum enregistré.');
  }

  function renderOrdersTable() {
    var data = Store.getData();
    var q = (document.getElementById('adminOrderSearch').value || '').toLowerCase();
    var statusFilter = document.getElementById('adminOrderStatusFilter').value;

    var orders = (data.orders || []).filter(function (o) {
      var matchStatus = statusFilter === 'All' || o.status === statusFilter;
      var matchQ = !q ||
        o.id.toLowerCase().indexOf(q) !== -1 ||
        (o.customer.name || '').toLowerCase().indexOf(q) !== -1 ||
        (o.customer.phone || '').toLowerCase().indexOf(q) !== -1;
      return matchStatus && matchQ;
    });

    var statuses = ['Pending', 'Confirmed', 'Shipped', 'Delivered', 'Cancelled'];
    document.getElementById('adminOrdersBody').innerHTML = orders.map(function (o) {
      var itemsStr = (o.items || []).map(function (i) {
        return i.name + ' (' + i.volume + ' × ' + i.qty + ')';
      }).join('<br>');

      var opts = statuses.map(function (st) {
        return '<option value="' + st + '" ' + (o.status === st ? 'selected' : '') + '>' + st + '</option>';
      }).join('');

      return '<tr>' +
        '<td><strong>' + escapeHtml(o.id) + '</strong><br><small style="color:var(--text-muted);">' + escapeHtml((o.createdAt || '').slice(0, 10)) + '</small></td>' +
        '<td>' + escapeHtml(o.customer.name) + '<br><small style="color:var(--text-muted);">' + escapeHtml(o.customer.phone) + '</small></td>' +
        '<td>' + escapeHtml(o.customer.wilayaCode) + ' — ' + escapeHtml(o.customer.wilayaName) + '<br><small>' + escapeHtml(o.customer.commune) + '</small></td>' +
        '<td><span class="badge">' + escapeHtml(o.deliveryType === 'stopdesk' ? 'Stop-Desk' : 'Domicile') + '</span></td>' +
        '<td><small>' + itemsStr + '</small></td>' +
        '<td><strong>' + escapeHtml(Store.formatPrice(o.total)) + '</strong></td>' +
        '<td><select class="select" data-order-status="' + escapeHtml(o.id) + '" style="min-width:130px; padding:0.4rem;">' + opts + '</select></td>' +
      '</tr>';
    }).join('') || '<tr><td colspan="7" style="text-align:center; color:var(--text-muted);">Aucune commande.</td></tr>';

    document.querySelectorAll('[data-order-status]').forEach(function (sel) {
      sel.addEventListener('change', function () {
        var orderId = sel.getAttribute('data-order-status');
        var d = Store.getData();
        var target = d.orders.find(function (o) { return o.id === orderId; });
        if (target) {
          target.status = sel.value;
          Store.saveData(d);
          renderOverview();
          showToast(orderId + ' → ' + sel.value);
        }
      });
    });
  }

  function renderPromos() {
    var data = Store.getData();
    document.getElementById('promoTableBody').innerHTML = (data.promoCodes || []).map(function (p, idx) {
      return '<tr>' +
        '<td><strong>' + escapeHtml(p.code) + '</strong></td>' +
        '<td>' + (p.type === 'percent' ? p.value + '%' : Store.formatPrice(p.value)) + '</td>' +
        '<td>' + escapeHtml(Store.formatPrice(p.minOrder || 0)) + '</td>' +
        '<td><button type="button" class="badge ' + (p.active ? 'badge-success' : 'badge-danger') + '" data-toggle-promo="' + idx + '">' + (p.active ? 'Actif' : 'Inactif') + '</button></td>' +
        '<td><button type="button" class="btn btn-danger btn-sm" data-del-promo="' + idx + '">' + Icons.trash + '</button></td>' +
      '</tr>';
    }).join('');

    document.querySelectorAll('[data-toggle-promo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = Store.getData();
        var idx = parseInt(btn.getAttribute('data-toggle-promo'), 10);
        if (d.promoCodes[idx]) {
          d.promoCodes[idx].active = !d.promoCodes[idx].active;
          Store.saveData(d);
          renderPromos();
        }
      });
    });
    document.querySelectorAll('[data-del-promo]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = Store.getData();
        d.promoCodes.splice(parseInt(btn.getAttribute('data-del-promo'), 10), 1);
        Store.saveData(d);
        renderPromos();
      });
    });
  }

  function renderWilayaRates() {
    var data = Store.getData();
    var q = (document.getElementById('wilayaRateSearch').value || '').toLowerCase();
    var list = WILAYAS.filter(function (w) {
      return !q || w.name.toLowerCase().indexOf(q) !== -1 || w.code.indexOf(q) !== -1;
    });

    document.getElementById('wilayaRatesBody').innerHTML = list.map(function (w) {
      var rate = (data.shippingRates && data.shippingRates[w.code]) || { stopDesk: w.stopDesk, home: w.home };
      return '<tr>' +
        '<td><strong>' + escapeHtml(w.code) + '</strong></td>' +
        '<td>' + escapeHtml(w.name) + '</td>' +
        '<td><input type="number" class="input" style="max-width:120px; padding:0.4rem;" data-rate-code="' + w.code + '" data-rate-type="stopDesk" value="' + rate.stopDesk + '" /></td>' +
        '<td><input type="number" class="input" style="max-width:120px; padding:0.4rem;" data-rate-code="' + w.code + '" data-rate-type="home" value="' + rate.home + '" /></td>' +
      '</tr>';
    }).join('');

    document.querySelectorAll('[data-rate-code]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var code = inp.getAttribute('data-rate-code');
        var type = inp.getAttribute('data-rate-type');
        var d = Store.getData();
        if (!d.shippingRates[code]) d.shippingRates[code] = { stopDesk: 450, home: 800 };
        d.shippingRates[code][type] = Math.max(0, Number(inp.value) || 0);
        Store.saveData(d);
        showToast('Wilaya ' + code + ' mise à jour.');
      });
    });
  }

  function bindEvents() {
    document.getElementById('pinForm').addEventListener('submit', handlePinSubmit);
    document.getElementById('lockAdminBtn').addEventListener('click', lockAdmin);

    document.getElementById('adminThemeToggle').addEventListener('click', function () {
      applyTheme(state.theme === 'dark' ? 'light' : 'dark');
    });

    document.querySelectorAll('.lang-btn').forEach(function (btn) {
      btn.addEventListener('click', function () { applyLang(btn.dataset.lang); });
    });

    document.getElementById('sidebarNav').addEventListener('click', function (e) {
      var btn = e.target.closest('.sidebar-btn');
      if (btn) switchTab(btn.dataset.tab);
    });

    document.getElementById('adminCatalogSearch').addEventListener('input', renderCatalogTable);
    document.getElementById('addPerfumeBtn').addEventListener('click', function () { openPerfumeModal(null); });
    document.getElementById('closePerfumeModal').addEventListener('click', function () {
      document.getElementById('perfumeModalOverlay').classList.remove('open');
    });
    document.getElementById('perfumeForm').addEventListener('submit', handlePerfumeSave);

    document.getElementById('pImageUpload').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        document.getElementById('pImage').value = ev.target.result;
        showToast('Image chargée.');
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('adminOrderSearch').addEventListener('input', renderOrdersTable);
    document.getElementById('adminOrderStatusFilter').addEventListener('change', renderOrdersTable);
    document.getElementById('wilayaRateSearch').addEventListener('input', renderWilayaRates);

    document.getElementById('addPromoForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var code = document.getElementById('promoCodeInput').value.trim().toUpperCase();
      var type = document.getElementById('promoTypeInput').value;
      var value = Number(document.getElementById('promoValueInput').value) || 0;
      var minOrder = Number(document.getElementById('promoMinInput').value) || 0;
      if (!code || value <= 0) return;
      var d = Store.getData();
      d.promoCodes.push({ code: code, type: type, value: value, minOrder: minOrder, active: true });
      Store.saveData(d);
      e.target.reset();
      renderPromos();
      showToast('Promo ' + code + ' ajoutée.');
    });

    document.getElementById('exportJsonBtn').addEventListener('click', function () {
      var blob = new Blob([Store.exportBackupJson()], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'verone-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      URL.revokeObjectURL(url);
      showToast('Sauvegarde exportée.');
    });

    document.getElementById('importJsonInput').addEventListener('change', function (e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        try {
          Store.importBackupJson(ev.target.result);
          renderAll();
          showToast('Sauvegarde importée.');
        } catch (err) {
          showToast('Fichier JSON invalide.');
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('resetSeedBtn').addEventListener('click', function () {
      if (!confirm('Réinitialiser toutes les données par défaut ?')) return;
      Store.resetToSeed();
      renderAll();
      showToast('Données réinitialisées.');
    });

    document.getElementById('changePinForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var newPin = document.getElementById('newPinInput').value.trim();
      if (newPin.length < 4) return;
      var d = Store.getData();
      d.settings = d.settings || {};
      d.settings.adminPin = newPin;
      Store.saveData(d);
      e.target.reset();
      showToast('PIN mis à jour.');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('pinLockIcon').innerHTML = Icons.lock;
    document.getElementById('closePerfumeModal').innerHTML = Icons.close;
    applyTheme(state.theme);
    applyLang(state.lang);
    bindEvents();
    Store.hydrateFromJsonIfEmpty();
  });
})();
