
const COOKIE_KEY = "lnfraza_cookie_consent";

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID;
const META_ID = import.meta.env.VITE_META_PIXEL_ID;

let googleLoaded = false;
let metaLoaded = false;

let lastGooglePage = null;
let lastMetaPage = null;

// 1. Récupérer les préférences du visiteur

export function getCookieConsent() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(COOKIE_KEY)
    );

    if (
      saved &&
      typeof saved.analytics === "boolean" &&
      typeof saved.marketing === "boolean" &&
      typeof saved.expiresAt === "number" &&
      Date.now() < saved.expiresAt
    ) {
      return saved;
    }
  } catch {
    return null;
  }

  return null;
}

// 2. Charger Google Analytics

function loadGoogleAnalytics() {
  if (googleLoaded || !GA_ID) return;

  googleLoaded = true;

  window.dataLayer = window.dataLayer || [];

  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  window.gtag("js", new Date());

  window.gtag("config", GA_ID, {
    send_page_view: false,
  });

  const script = document.createElement("script");

  script.async = true;
  script.src =
    `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;

  document.head.appendChild(script);
}

// 3. Charger Meta Pixel

function loadMetaPixel() {
  if (metaLoaded || !META_ID) return;

  metaLoaded = true;

  const fbq = function () {
    if (fbq.callMethod) {
      fbq.callMethod.apply(fbq, arguments);
    } else {
      fbq.queue.push(arguments);
    }
  };

  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = "2.0";

  window.fbq = fbq;
  window._fbq = fbq;

  window.fbq("init", META_ID);

  const script = document.createElement("script");

  script.async = true;
  script.src =
    "https://connect.facebook.net/en_US/fbevents.js";

  document.head.appendChild(script);
}

// 4. Suivre les visites autorisées

export function trackPageView() {
  const consent = getCookieConsent();

  if (!consent) return;

  const page =
    window.location.pathname +
    window.location.search;

  // Google Analytics
  if (consent.analytics && GA_ID) {
    loadGoogleAnalytics();

    if (page !== lastGooglePage) {
      window.gtag("event", "page_view", {
        page_title: document.title,
        page_location: window.location.href,
        send_to: GA_ID,
      });

      lastGooglePage = page;
    }
  }

  // Meta Pixel
  if (consent.marketing && META_ID) {
    loadMetaPixel();

    if (page !== lastMetaPage) {
      window.fbq("track", "PageView");

      lastMetaPage = page;
    }
  }
}

// À coller à la fin de src/lib/tracking.js, après trackPageView().
// Chaque ligne contient { id, name, price, quantity }.
// price = prix unitaire en euros après remise, hors livraison.
// Pour une remise globale, répartir les centimes entre les lignes avant l'appel.
// Ne jamais passer d'adresse, d'e-mail ni d'identifiant de session Stripe.

function toCents(amount) {
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount < 0) {
    throw new Error("Montant invalide");
  }
  const cents = Math.round(amount * 100);
  if (!Number.isSafeInteger(cents) || Math.abs(amount * 100 - cents) > 0.000001) {
    throw new Error("Montant attendu en euros avec deux décimales maximum");
  }
  return cents;
}

function commerceId(id) {
  if (typeof id === "string" && id.trim()) return id.trim();
  if (Number.isSafeInteger(id)) return String(id);
  throw new Error("Identifiant manquant");
}

// Limite les doublons par commande et par plateforme dans ce navigateur.
// La mise en file d'attente ne garantit pas la réception par la plateforme.
const queuedOrders = new Set();

function queueCommerceEvent(platform, orderId, send) {
  const key = orderId && "lnfraza_purchase_" + platform + "_" + orderId;
  if (key) {
    if (queuedOrders.has(key)) return;
    try {
      if (localStorage.getItem(key) === "1") return;
    } catch { /* La mémoire de la page reste disponible. */ }
  }

  try {
    send();
  } catch {
    console.warn("Événement e-commerce non envoyé", platform);
    return;
  }

  if (key) {
    queuedOrders.add(key);
    try {
      localStorage.setItem(key, "1");
    } catch { /* Le dédoublonnage reste limité à cette page. */ }
  }
}

function trackCommerce(gaEvent, metaEvent, lines, options = {}) {
  const consent = getCookieConsent();
  const google = consent?.analytics && GA_ID;
  const meta = consent?.marketing && META_ID;
  if (!google && !meta) return;

  try {
    if (!Array.isArray(lines) || !lines.length) return;
    const purchase = gaEvent === "purchase";
    const orderId = purchase ? commerceId(options.orderId) : null;
    const shipping = purchase ? toCents(options.shipping ?? 0) : 0;
    let subtotal = 0;
    let units = 0;

    const items = lines.map(({ id, name, price, quantity = 1 }) => {
      if (typeof name !== "string" || !name.trim() ||
          !Number.isSafeInteger(quantity) || quantity < 1) {
        throw new Error("Ligne produit invalide");
      }
      const cents = toCents(price);
      subtotal += cents * quantity;
      units += quantity;
      return { item_id: commerceId(id), item_name: name.trim(), price: cents / 100, quantity };
    });

    if (!Number.isSafeInteger(subtotal + shipping) || !Number.isSafeInteger(units)) return;
    // L&F RAZA sans TVA. Vérifier la cohérence avec la commande payée.
    if (purchase && subtotal + shipping !== toCents(options.totalPaid)) {
      console.warn("Tracking ignoré : le total diffère du montant payé.");
      return;
    }

    if (google) {
      queueCommerceEvent("ga4", orderId, () => {
        loadGoogleAnalytics();
        window.gtag("event", gaEvent, {
          send_to: GA_ID,
          currency: "EUR",
          value: subtotal / 100,
          items,
          ...(purchase && { transaction_id: orderId, shipping: shipping / 100 }),
        });
      });
    }

    if (meta) {
      queueCommerceEvent("meta", orderId, () => {
        loadMetaPixel();
        const custom = gaEvent === "view_cart" || gaEvent === "remove_from_cart";
        const data = {
          currency: "EUR",
          value: (subtotal + shipping) / 100,
          content_type: "product",
          content_ids: items.map(item => item.item_id),
          contents: items.map(item => ({
            id: item.item_id, quantity: item.quantity, item_price: item.price,
          })),
          num_items: units,
        };

        if (purchase) {
          window.fbq("track", "Purchase", data, { eventID: "purchase_" + orderId });
        } else {
          window.fbq(custom ? "trackCustom" : "track", metaEvent, data);
        }
      });
    }
  } catch {
    // Une erreur de mesure ne doit pas bloquer le panier ou le paiement.
    console.warn("Tracking ignoré : vérifier les données de", gaEvent);
  }
}

export function trackViewItem(product) {
  trackCommerce("view_item", "ViewContent", [{ ...product, quantity: 1 }]);
}

// Quantité ajoutée ou retirée lors du clic, pas la quantité totale du panier.
export function trackAddToCart(product, quantity = 1) {
  trackCommerce("add_to_cart", "AddToCart", [{ ...product, quantity }]);
}

export function trackRemoveFromCart(product, quantity = 1) {
  trackCommerce("remove_from_cart", "RemoveFromCart", [{ ...product, quantity }]);
}

export function trackViewCart(lines) {
  trackCommerce("view_cart", "ViewCart", lines);
}

export function trackBeginCheckout(lines) {
  trackCommerce("begin_checkout", "InitiateCheckout", lines);
}

// Appeler uniquement après confirmation du paiement par le serveur.
// Utiliser les lignes de la commande enregistrée, et non le panier local.
// trackPurchase({ orderId, items, shipping, totalPaid })
export function trackPurchase(order) {
  if (order?.items) trackCommerce("purchase", "Purchase", order.items, order);
}

