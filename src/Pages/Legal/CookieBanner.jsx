
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getCookieConsent } from "../../lib/tracking";
import "../../styles/CookieBanner.css";

const COOKIE_KEY = "lnfraza_cookie_consent";
const COOKIE_DURATION = 180 * 24 * 60 * 60 * 1000;

export default function CookieBanner() {

  const [consent, setConsent] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(COOKIE_KEY)
      );

      if (
        saved &&
        typeof saved.analytics === "boolean" &&
        typeof saved.marketing === "boolean" &&
        Date.now() < saved.expiresAt
      ) {
        return saved;
      }
    } catch {
      // Aucun consentement valide
    }

    return null;
  });


  const clearTrackingCookies = (analyticsChoice, marketingChoice) => {
    const hostname = window.location.hostname;
    const parts = hostname.split(".");

    const domains = [""];

    for (let i = 0; i < parts.length - 1; i++) {
      domains.push("." + parts.slice(i).join("."));
    }

    document.cookie.split(";").forEach((cookie) => {
      const name = cookie.split("=")[0].trim();

      const isGoogleCookie = /^(_ga|_gid|_gat)/.test(name);
      const isMetaCookie = /^(_fbp|_fbc)/.test(name);

      if (
        (!analyticsChoice && isGoogleCookie) ||
        (!marketingChoice && isMetaCookie)
      ) {
        domains.forEach((domain) => {
          const domainPart = domain
            ? `; domain=${domain}`
            : "";

          document.cookie =
            `${name}=; Max-Age=0; path=/${domainPart}`;
        });
      }
    });
  };


  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);


  useEffect(() => {
    const openSettings = () => {
      const saved = getCookieConsent();

      setAnalytics(saved?.analytics ?? false);
      setMarketing(saved?.marketing ?? false);

      setShowSettings(true);
      setConsent(null);
    };

    window.addEventListener(
      "open-cookie-settings",
      openSettings
    );

    return () => {
      window.removeEventListener(
        "open-cookie-settings",
        openSettings
      );
    };
  }, []);


  const saveConsent = (analyticsChoice, marketingChoice) => {
    const now = Date.now();

    const preferences = {
      analytics: analyticsChoice,
      marketing: marketingChoice,
      savedAt: now,
      expiresAt: now + COOKIE_DURATION,
    };

    try {
      localStorage.setItem(
        COOKIE_KEY,
        JSON.stringify(preferences)
      );
    } catch (error) {
      console.error(
        "Erreur lors de l'enregistrement du consentement :",
        error
      );

      try {
        localStorage.removeItem(COOKIE_KEY);
      } catch {
        // Stockage inaccessible
      }

      clearTrackingCookies(false, false);

      alert(
        "Impossible d'enregistrer vos préférences de cookies."
      );

      return;
    }

    clearTrackingCookies(analyticsChoice, marketingChoice);

    window.location.reload();
  };

  if (consent) {
    return null;
  }

  return (
    <aside
      className="CookieBanner"
      aria-label="Gestion des cookies"
    >
      <div className="CookieBanner_content">

        <h2>Gestion des cookies</h2>

        <p>
          L&F RAZA utilise des technologies nécessaires
          au fonctionnement du site et, avec votre
          accord, des cookies statistiques et
          publicitaires pour analyser la fréquentation
          et améliorer nos services.
        </p>

        <p>
          Vous pouvez accepter, refuser ou personnaliser
          ces cookies. Votre choix pourra être modifié
          à tout moment.
          Consultez notre{" "}
          <Link to="/CookiesPolicy">
            politique de cookies
          </Link>.
        </p>

        {showSettings && (
          <div className="CookieBanner_settings">

            <div className="CookieBanner_option">
              <div>
                <h3>Cookies nécessaires</h3>
                <p>
                  Indispensables au panier,
                  à la connexion et au fonctionnement
                  du site.
                </p>
              </div>

              <span>Toujours actifs</span>
            </div>

            <div className="CookieBanner_option">
              <div>
                <h3>Cookies statistiques</h3>
                <p>
                  Google Analytics permet de mesurer
                  la fréquentation du site.
                </p>
              </div>

              <input
                type="checkbox"
                aria-label="Autoriser les cookies statistiques"
                checked={analytics}
                onChange={(e) =>
                  setAnalytics(e.target.checked)
                }
              />
            </div>

            <div className="CookieBanner_option">
              <div>
                <h3>Cookies publicitaires</h3>
                <p>
                  Meta Pixel permet de mesurer
                  l'efficacité de nos campagnes
                  publicitaires.
                </p>
              </div>

              <input
                type="checkbox"
                aria-label="Autoriser les cookies publicitaires"
                checked={marketing}
                onChange={(e) =>
                  setMarketing(e.target.checked)
                }
              />
            </div>

            <button
              type="button"
              className="CookieBanner_save"
              onClick={() =>
                saveConsent(analytics, marketing)
              }
            >
              Enregistrer mes choix
            </button>

          </div>
        )}

        <div className="CookieBanner_actions">
          <button
            type="button"
            className="CookieBanner_refuse"
            onClick={() => saveConsent(false, false)}
          >
            Tout refuser
          </button>

          <button
            type="button"
            className="CookieBanner_accept"
            onClick={() => saveConsent(true, true)}
          >
            Tout accepter
          </button>

          <button
            type="button"
            className="CookieBanner_customize"
            onClick={() =>
              setShowSettings(!showSettings)
            }
          >
            {showSettings
              ? "Masquer les préférences"
              : "Personnaliser"}
          </button>
        </div>

      </div>
    </aside>
  );
}
