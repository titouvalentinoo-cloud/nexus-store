/**
 * NEXUS Store — Shared Orders Store & Firebase Realtime Database Stub
 * Works immediately offline / on GitHub Pages via localStorage ('nexus_orders').
 * To enable cross-device sync, paste your Firebase Realtime Database URL below.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'nexus_orders';

  // =========================================================================
  // FIREBASE REALTIME DATABASE CONFIG (STUB)
  // Replace databaseURL with your Firebase RTDB URL, e.g.:
  // 'https://your-project-id-default-rtdb.firebaseio.com'
  // Leave databaseURL as '' to run purely on localStorage.
  // =========================================================================
  const FIREBASE_CONFIG = {
    databaseURL: '', // <-- Paste Firebase RTDB URL here
    authSecret: ''   // <-- Optional legacy secret / token if rules require ?auth=
  };

  function isFirebaseEnabled() {
    return Boolean(FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.databaseURL.trim());
  }

  function firebaseUrl(path) {
    const base = FIREBASE_CONFIG.databaseURL.replace(/\/+$/, '');
    const suffix = FIREBASE_CONFIG.authSecret
      ? `?auth=${encodeURIComponent(FIREBASE_CONFIG.authSecret)}`
      : '';
    return `${base}/${path}.json${suffix}`;
  }

  function readLocalOrders() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalOrders(orders) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
      return true;
    } catch (_) {
      return false;
    }
  }

  function generateOrderId() {
    const year = new Date().getFullYear();
    const prefix = `NX-${year}-`;
    const orders = readLocalOrders();
    let maxNum = 0;
    for (const o of orders) {
      if (o && typeof o.orderId === 'string' && o.orderId.startsWith(prefix)) {
        const n = parseInt(o.orderId.slice(prefix.length), 10);
        if (!Number.isNaN(n) && n > maxNum) maxNum = n;
      }
    }
    const next = String(maxNum + 1).padStart(3, '0');
    return `${prefix}${next}`;
  }

  async function firebasePutOrder(order) {
    if (!isFirebaseEnabled()) return false;
    try {
      const res = await fetch(firebaseUrl(`orders/${encodeURIComponent(order.orderId)}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function firebasePatchOrder(orderId, patch) {
    if (!isFirebaseEnabled()) return false;
    try {
      const res = await fetch(firebaseUrl(`orders/${encodeURIComponent(orderId)}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch)
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function firebaseDeleteOrder(orderId) {
    if (!isFirebaseEnabled()) return false;
    try {
      const res = await fetch(firebaseUrl(`orders/${encodeURIComponent(orderId)}`), {
        method: 'DELETE'
      });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function firebaseClearAll() {
    if (!isFirebaseEnabled()) return false;
    try {
      const res = await fetch(firebaseUrl('orders'), { method: 'DELETE' });
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  async function syncFromFirebase() {
    const local = readLocalOrders();
    if (!isFirebaseEnabled()) return local;
    try {
      const res = await fetch(firebaseUrl('orders'));
      if (!res.ok) return local;
      const data = await res.json();
      if (!data || typeof data !== 'object') return local;
      const remoteOrders = Object.values(data).filter(Boolean);
      const map = new Map();
      for (const o of local) {
        if (o && o.orderId) map.set(o.orderId, o);
      }
      for (const o of remoteOrders) {
        if (o && o.orderId) map.set(o.orderId, o);
      }
      const merged = Array.from(map.values()).sort(
        (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
      );
      writeLocalOrders(merged);
      return merged;
    } catch (_) {
      return local;
    }
  }

  async function saveOrder(orderInput) {
    const orders = readLocalOrders();
    const order = {
      orderId: orderInput.orderId || generateOrderId(),
      timestamp: orderInput.timestamp || new Date().toISOString(),
      source: orderInput.source || 'template',
      template: orderInput.template || 'Black Code Store',
      storeName: (orderInput.storeName || '').trim(),
      productType: orderInput.productType || 'Fashion',
      variants: Array.isArray(orderInput.variants) ? orderInput.variants : [],
      contactName: (orderInput.contactName || '').trim(),
      phone: (orderInput.phone || '').trim(),
      languages: Array.isArray(orderInput.languages) ? orderInput.languages : ['Arabic'],
      logoStatus: orderInput.logoStatus || 'Will be sent later',
      logoPreview: orderInput.logoPreview || '',
      referenceName: orderInput.referenceName || '',
      referencePreview: orderInput.referencePreview || '',
      brandColors: orderInput.brandColors || 'Keep Template Colors',
      social: (orderInput.social || '').trim(),
      package: orderInput.package || 'Web + Admin + Android APK',
      deliveryOptions: Array.isArray(orderInput.deliveryOptions) ? orderInput.deliveryOptions : [],
      notes: (orderInput.notes || '').trim(),
      status: orderInput.status || 'Pending'
    };

    orders.unshift(order);
    writeLocalOrders(orders);
    await firebasePutOrder(order);
    return order;
  }

  async function updateOrderStatus(orderId, status) {
    const orders = readLocalOrders();
    const idx = orders.findIndex(o => o.orderId === orderId);
    if (idx === -1) return null;
    orders[idx].status = status;
    orders[idx].updatedAt = new Date().toISOString();
    writeLocalOrders(orders);
    await firebasePatchOrder(orderId, { status, updatedAt: orders[idx].updatedAt });
    return orders[idx];
  }

  async function deleteOrder(orderId) {
    const orders = readLocalOrders().filter(o => o.orderId !== orderId);
    writeLocalOrders(orders);
    await firebaseDeleteOrder(orderId);
    return orders;
  }

  async function clearAllOrders() {
    writeLocalOrders([]);
    await firebaseClearAll();
    return [];
  }

  /**
   * Resizes an uploaded image file to a small base64 data URL (<= ~50KB)
   * so logo previews can be safely stored in localStorage.
   */
  function fileToSmallBase64(file, maxDim = 220) {
    return new Promise((resolve) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        resolve('');
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => resolve('');
      reader.onload = (ev) => {
        const dataUrl = ev.target && ev.target.result ? String(ev.target.result) : '';
        if (file.type === 'image/svg+xml' || dataUrl.length <= 45000) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onerror = () => resolve('');
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || maxDim) * scale));
          const h = Math.max(1, Math.round((img.height || maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve('');
            return;
          }
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL('image/webp', 0.8));
          } catch (_) {
            resolve(canvas.toDataURL('image/png'));
          }
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  global.NexusOrders = {
    STORAGE_KEY,
    FIREBASE_CONFIG,
    isFirebaseEnabled,
    getOrders: readLocalOrders,
    syncFromFirebase,
    generateOrderId,
    saveOrder,
    updateOrderStatus,
    deleteOrder,
    clearAllOrders,
    fileToSmallBase64
  };
})(window);
