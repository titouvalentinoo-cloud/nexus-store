/**
 * NEXUS Store — Firebase Realtime Database REST API Module
 * Node: /nexus_orders (isolated from /rooms and other root nodes)
 * Falls back gracefully to localStorage ('nexus_orders') when offline.
 */
(function (global) {
  'use strict';

  const BASE_URL = 'https://abderrahmane-bd-default-rtdb.firebaseio.com/nexus_orders';
  const STORAGE_KEY = 'nexus_orders';

  let lastCloudConnected = false;

  async function getAuthQuery() {
    try {
      if (global.firebase && typeof global.firebase.auth === 'function') {
        const user = global.firebase.auth().currentUser;
        if (user && typeof user.getIdToken === 'function') {
          const token = await user.getIdToken();
          if (token) return `?auth=${encodeURIComponent(token)}`;
        }
      }
    } catch (_) {}
    return '';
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

  function sortNewestFirst(orders) {
    return [...orders].sort(
      (a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0)
    );
  }

  function generateOrderId() {
    return `NX-${Date.now()}`;
  }

  function normalizeOrder(orderInput) {
    const normalized = {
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
    const extraFields = [
      'plan', 'planLabel', 'entrySource', 'selectedTemplate', 'selectedAndroidTemplate',
      'baseOnly', 'addOns', 'addOnDetails', 'basePrice', 'extraCampaigns',
      'extraCampaignTotal', 'totalPrice', 'estimatedTotal', 'customizations',
      'productName', 'productImage', 'productImageName', 'customerName',
      'customerPhone', 'language', 'deviceIsWindows', 'lang', 'wilaya', 'commune',
      'deliveryType', 'bundleTier', 'promoCode', 'subtotal', 'discount', 'deliveryFee', 'total'
    ];
    for (let i = 0; i < extraFields.length; i++) {
      const k = extraFields[i];
      if (orderInput[k] !== undefined && orderInput[k] !== null && orderInput[k] !== '') {
        normalized[k] = orderInput[k];
      }
    }
    return normalized;
  }

  async function saveOrder(orderInput) {
    const order = normalizeOrder(orderInput);

    // Save to localStorage immediately
    const local = readLocalOrders().filter(o => o && o.orderId !== order.orderId);
    local.unshift(order);
    writeLocalOrders(sortNewestFirst(local));

    // Direct write to /nexus_orders/<orderId>.json (PUT = REST set) with 5s timeout
    const authQuery = await getAuthQuery();
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const writePromise = fetch(`${BASE_URL}/${encodeURIComponent(order.orderId)}.json${authQuery}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
      signal: controller ? controller.signal : undefined
    }).then((res) => {
      lastCloudConnected = res.ok;
      return res;
    });

    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => {
        if (controller) controller.abort();
        reject(new Error('Firebase write timeout'));
      }, 5000);
    });

    try {
      await Promise.race([writePromise, timeoutPromise]);
    } catch (_) {
      lastCloudConnected = false;
    } finally {
      clearTimeout(timeoutId);
    }

    return order;
  }

  async function fetchOrders() {
    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${BASE_URL}.json${authQuery}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      lastCloudConnected = true;

      const orders = data && typeof data === 'object'
        ? sortNewestFirst(Object.values(data).filter(Boolean))
        : [];
      writeLocalOrders(orders);
      return orders;
    } catch (_) {
      lastCloudConnected = false;
      return sortNewestFirst(readLocalOrders());
    }
  }

  async function updateOrderStatus(orderId, newStatus) {
    const updatedAt = new Date().toISOString();
    const local = readLocalOrders();
    const idx = local.findIndex(o => o && o.orderId === orderId);
    if (idx !== -1) {
      local[idx].status = newStatus;
      local[idx].updatedAt = updatedAt;
      writeLocalOrders(local);
    }

    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${BASE_URL}/${encodeURIComponent(orderId)}.json${authQuery}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, updatedAt })
      });
      lastCloudConnected = res.ok;
    } catch (_) {
      lastCloudConnected = false;
    }

    return idx !== -1 ? local[idx] : null;
  }

  async function deleteOrder(orderId) {
    const local = readLocalOrders().filter(o => o && o.orderId !== orderId);
    writeLocalOrders(local);

    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${BASE_URL}/${encodeURIComponent(orderId)}.json${authQuery}`, {
        method: 'DELETE'
      });
      lastCloudConnected = res.ok;
    } catch (_) {
      lastCloudConnected = false;
    }

    return local;
  }

  async function clearAllOrders() {
    writeLocalOrders([]);
    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${BASE_URL}.json${authQuery}`, { method: 'DELETE' });
      lastCloudConnected = res.ok;
    } catch (_) {
      lastCloudConnected = false;
    }
    return [];
  }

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

  const MESSAGES_URL = 'https://abderrahmane-bd-default-rtdb.firebaseio.com/messages';
  const MESSAGES_STORAGE_KEY = 'nexus_messages';

  function readLocalMessages() {
    try {
      const raw = localStorage.getItem(MESSAGES_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function writeLocalMessages(msgs) {
    try {
      localStorage.setItem(MESSAGES_STORAGE_KEY, JSON.stringify(msgs));
      return true;
    } catch (_) {
      return false;
    }
  }

  async function saveContactMessage(input) {
    const msg = {
      msgId: input.msgId || ('MSG-' + Date.now()),
      senderName: (input.senderName || '').trim(),
      contact: (input.contact || '').trim(),
      subject: (input.subject || '').trim(),
      message: (input.message || '').trim(),
      language: input.language || 'ar',
      timestamp: input.timestamp || new Date().toISOString(),
      read: false
    };
    const local = readLocalMessages().filter(m => m && m.msgId !== msg.msgId);
    local.unshift(msg);
    writeLocalMessages(sortNewestFirst(local));

    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${MESSAGES_URL}/${encodeURIComponent(msg.msgId)}.json${authQuery}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(msg)
      });
      lastCloudConnected = res.ok;
    } catch (_) {
      lastCloudConnected = false;
    }
    return msg;
  }

  async function fetchContactMessages() {
    try {
      const authQuery = await getAuthQuery();
      const res = await fetch(`${MESSAGES_URL}.json${authQuery}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      lastCloudConnected = true;
      const list = data && typeof data === 'object'
        ? Object.keys(data).map(k => ({ ...data[k], msgId: (data[k] && data[k].msgId) || k }))
        : [];
      const sorted = sortNewestFirst(list);
      writeLocalMessages(sorted);
      return sorted;
    } catch (_) {
      lastCloudConnected = false;
      return sortNewestFirst(readLocalMessages());
    }
  }

  async function markContactMessageRead(msgId, read) {
    const local = readLocalMessages().map(m => m && m.msgId === msgId ? { ...m, read: Boolean(read) } : m);
    writeLocalMessages(local);
    try {
      const authQuery = await getAuthQuery();
      await fetch(`${MESSAGES_URL}/${encodeURIComponent(msgId)}.json${authQuery}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ read: Boolean(read) })
      });
    } catch (_) {}
  }

  async function deleteContactMessage(msgId) {
    const local = readLocalMessages().filter(m => m && m.msgId !== msgId);
    writeLocalMessages(local);
    try {
      const authQuery = await getAuthQuery();
      await fetch(`${MESSAGES_URL}/${encodeURIComponent(msgId)}.json${authQuery}`, {
        method: 'DELETE'
      });
    } catch (_) {}
  }

  global.NexusFirebaseOrders = {
    BASE_URL,
    STORAGE_KEY,
    saveOrder,
    fetchOrders,
    updateOrderStatus,
    deleteOrder,
    clearAllOrders,
    generateOrderId,
    fileToSmallBase64,
    getOrdersLocal: readLocalOrders,
    saveContactMessage,
    fetchContactMessages,
    markContactMessageRead,
    deleteContactMessage,
    isCloudConnected: () => lastCloudConnected
  };

  // Top-level helpers for direct usage
  global.saveOrder = saveOrder;
  global.fetchOrders = fetchOrders;
  global.updateOrderStatus = updateOrderStatus;
  global.deleteOrder = deleteOrder;
})(window);
