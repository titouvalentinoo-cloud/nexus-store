/**
 * Vérone Luxury Fragrances — Firebase Realtime Database Configuration Stub
 *
 * Offline-first architecture:
 * By default (`enabled: false`), both app1-storefront and app2-admin run
 * 100% locally using `localStorage` and `shared/data.json` seed data.
 *
 * To connect Firebase Realtime Database later:
 * 1. Create a Firebase project and enable Realtime Database.
 * 2. Paste your project's `databaseURL` and `apiKey` below.
 * 3. Set `enabled: true`.
 * 4. The StoreCore engine will automatically sync products, orders,
 *    shippingRates, and promoCodes via Firebase REST API (or SDK) while
 *    keeping localStorage as an instant offline cache.
 */
(function (global) {
  'use strict';

  global.VERONE_FIREBASE_CONFIG = {
    enabled: false,
    apiKey: 'YOUR_FIREBASE_API_KEY',
    authDomain: 'your-project-id.firebaseapp.com',
    databaseURL: 'https://your-project-id-default-rtdb.europe-west1.firebasedatabase.app',
    projectId: 'your-project-id',
    storageBucket: 'your-project-id.appspot.com',
    messagingSenderId: '000000000000',
    appId: '1:000000000000:web:0000000000000000000000',
    paths: {
      products: 'verone/products',
      orders: 'verone/orders',
      shippingRates: 'verone/shippingRates',
      promoCodes: 'verone/promoCodes',
      settings: 'verone/settings'
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
