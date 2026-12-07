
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
