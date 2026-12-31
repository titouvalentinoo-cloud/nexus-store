/**
 * Centralized Nexus Store Pricing, Plans, Add-ons & Template Galleries
 * Update plan titles, base DZD prices, add-on prices, and extra campaign unit pricing here.
 */
(function (global) {
  'use strict';

  const NEXUS_PRICING_CONFIG = {
    plans: {
      'cod-landing-page': {
        id: 'cod-landing-page',
        basePrice: 35000,
        compareAtPrice: 50000,
        canonical: 'COD Landing Page — 35,000 DA',
        title: {
          en: 'COD Landing Page',
          fr: 'Page de vente COD',
          ar: 'صفحة هبوط COD'
        },
        onlyLabel: {
          en: 'Only COD Landing Page',
          fr: 'Page de vente COD uniquement',
          ar: 'صفحة هبوط COD فقط'
        }
      },
      'full-eshop': {
        id: 'full-eshop',
        basePrice: 80000,
        compareAtPrice: 120000,
        canonical: 'Full E-shop — 80,000 DA',
        title: {
          en: 'Full E-shop',
          fr: 'Boutique E-commerce',
          ar: 'متجر إلكتروني متكامل'
        },
        onlyLabel: {
          en: 'Full E-shop Only',
          fr: 'Boutique E-commerce uniquement',
          ar: 'المتجر المتكامل فقط'
        }
      },
      'eshop-android-app': {
        id: 'eshop-android-app',
        basePrice: null,
        compareAtPrice: null,
        canonical: 'E-shop + Android App — On quote',
        title: {
          en: 'E-shop + Android App',
          fr: 'Boutique + App Android',
          ar: 'متجر إلكتروني + تطبيق أندرويد'
        },
        onlyLabel: {
          en: 'E-shop + Android App Only',
          fr: 'Boutique + App Android uniquement',
          ar: 'المتجر + تطبيق أندرويد فقط'
        }
      }
    },

    extraCampaignUnitPrice: 15000, // TODO: confirm final DZD price

    addOns: {
      customDomain: {
        id: 'customDomain',
        price: 5000, // TODO: confirm final DZD price
        tier3Only: false,
        note: {
          en: 'Yearly renewal paid by client',
          fr: 'Renouvellement annuel à la charge du client',
          ar: 'رسوم التجديد السنوي يدفعها العميل'
        },
        label: {
          en: 'Custom Domain (.com / .dz)',
          fr: 'Nom de domaine personnalisé (.com / .dz)',
          ar: 'ربط نطاق مخصص (.com / .dz)'
        }
      },
      cibEdahabia: {
        id: 'cibEdahabia',
        price: 15000, // TODO: confirm final DZD price
        tier3Only: false,
        note: {
          en: 'Algerian gateway + server layer',
          fr: 'Passerelle algérienne + couche serveur',
          ar: 'بوابة دفع جزائرية + طبقة خادم'
        },
        label: {
          en: 'CIB / EDAHABIA Online Payment',
          fr: 'Paiement en ligne CIB / EDAHABIA',
          ar: 'الدفع الإلكتروني CIB / الذهبية'
        }
      },
      googlePlay: {
        id: 'googlePlay',
        price: 10000, // TODO: confirm final DZD price
        tier3Only: true,
        note: {
          en: 'Client covers $25 one-time Play fee',
          fr: 'Frais uniques de 25 $ à la charge du client',
          ar: 'يغطي العميل رسوم المطور 25$ لمرة واحدة'
        },
        label: {
          en: 'Google Play Store Publishing',
          fr: 'Publication Google Play Store',
          ar: 'النشر على Google Play'
        }
      }
    },

    codTemplates: [
      {
        key: 'cod-landing',
        name: 'Ralph- Half Zipper',
        category: {
          en: '1 Winning Product · 69-Wilaya COD',
          fr: '1 Produit Gagnant · COD 69 Wilayas',
          ar: 'منتج رابح واحد · 69 ولاية COD'
        },
        image: './assets/previews/cod-landing/images/ralph-noir.jpg',
        previewUrl: './assets/previews/cod-landing/index.html'
      }
    ],

    eshopTemplates: [
      { key: 'black-code', name: 'Black Code Store', image: './assets/thumbnails/black-code.jpg', previewUrl: './assets/previews/black-code/index.html' },
      { key: 'veloura', name: 'Veloura', image: './assets/thumbnails/veloura.jpg', previewUrl: './assets/previews/veloura/index.html' },
      { key: 'techpulse', name: 'TechPulse Store', image: './assets/thumbnails/techpulse.jpg', previewUrl: './assets/previews/techpulse/index.html' },
      { key: 'bistro', name: 'Bistro Express', image: './assets/thumbnails/bistro-express.jpg', previewUrl: './assets/previews/bistro-express/index.html' },
      { key: 'sora-rubi', name: 'Sora Rubi', image: './assets/thumbnails/sora-rubi.jpg', previewUrl: './assets/previews/sora-rubi/index.html' },
      { key: 'vespera-lab', name: 'Vespera Lab', image: './assets/thumbnails/vespera-lab.jpg', previewUrl: './assets/previews/vespera-lab/index.html' },
      { key: 'verone-parfum', name: 'Vérone', image: './assets/verone-hero.jpeg?v=2', previewUrl: './assets/previews/verone-parfum/app1-storefront/index.html' }
    ]
  };

  global.NEXUS_PRICING_CONFIG = NEXUS_PRICING_CONFIG;
})(window);
