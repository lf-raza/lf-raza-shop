import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { trackPurchase } from "../lib/tracking";
import "../styles/Success.css";

export default function Success({ setCart }) {
  const [state, setState] = useState("checking");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let tries = 0;
    const key = "lnfraza_checkout";

    // Ce repère concerne uniquement cette entrée de l’historique.
    // Il ne sert jamais à valider un paiement ni à déclencher le suivi.
    const marker = "lnfrazaConfirmationShown";
    if (window.history.state?.[marker] === true) {
      setState("alreadyShown");
      return;
    }

    async function verify() {
      try {
        const raw = sessionStorage.getItem(key);
        const saved = JSON.parse(raw);
        if (!saved?.sessionId || !saved?.checkoutProof) {
          setState("missing");
          return;
        }

        const response = await fetch(
          `${import.meta.env.VITE_API_URL}/api/stripe/confirm-checkout`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              sessionId: saved.sessionId,
              checkoutProof: saved.checkoutProof
            }),
            signal: controller.signal
          }
        );
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (sessionStorage.getItem(key) !== raw) {
          setState("missing");
          return;
        }
        if (response.status === 202 && data.state === "pending") {
          if (++tries < 6) timer = setTimeout(verify, 2000);
          else setState("pending");
          return;
        }
        if (!response.ok || data.state !== "paid") {
          setState("unverified");
          return;
        }

        // Seule la réponse paid du serveur permet d’arriver ici.
        setState("paid");
        try {
          window.history.replaceState(
            { ...window.history.state, [marker]: true },
            ""
          );
        } catch {
          console.warn("Impossible de mémoriser l’affichage de la confirmation.");
        }
        try {
          sessionStorage.removeItem(key);
          if (localStorage.getItem("cart") === saved.cartSnapshot) {
            setCart(current =>
              JSON.stringify(current) === saved.cartSnapshot ? [] : current
            );
          }
        } catch {
          console.warn("Nettoyage du panier non effectué.");
        }
        if (data.purchase) {
          try { trackPurchase(data.purchase); }
          catch { console.warn("Suivi de l'achat indisponible."); }
        }
      } catch {
        if (!controller.signal.aborted) setState("unverified");
      }
    }

    verify();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [setCart, attempt]);

  return (
    <main className="Success">
      <div className="Success_card">
        {state === "checking" ? (
          <h1 role="status">Vérification de votre commande…</h1>
        ) : state === "alreadyShown" ? (
          <>
            <h1>Commande déjà confirmée</h1>
            <p className="Success_message">
              Votre paiement a déjà été confirmé sur cette page.
              Vous n’avez rien à régler de plus.
            </p>
            <p className="Success_email">
              Retrouvez le détail de votre commande dans votre email de confirmation.
            </p>
          </>
        ) : state === "missing" ? (
          <>
            <h1>Suivi de votre commande</h1>
            <p className="Success_message">
              Nous ne pouvons pas retrouver le paiement depuis cette page.
              Si vous venez de payer, vérifiez vos emails ou contactez-nous
              avant de renouveler votre paiement.
            </p>
          </>
        ) : state === "paid" ? (
          <>
            <div className="Success_icon" aria-hidden="true">✓</div>
            <h1>Paiement réussi !</h1>
            <p className="Success_message">
              Merci pour votre commande ! Votre paiement a bien été validé.
            </p>
            <p className="Success_email">
              Vous allez recevoir un email de confirmation prochainement.
            </p>
          </>
        ) : (
          <>
            <h1>{state === "pending" ? "Confirmation en attente" : "Confirmation indisponible"}</h1>
            <p className="Success_message">
              {state === "pending"
                ? "Nous attendons encore la confirmation de votre paiement. Patientez quelques instants, puis vérifiez à nouveau."
                : "Nous n’avons pas pu vérifier votre paiement. Réessayez la vérification ou contactez-nous avant de payer à nouveau."}
            </p>
            <button type="button" className="Success_button" onClick={() => {
              setState("checking");
              setAttempt(n => n + 1);
            }}>
              Vérifier à nouveau
            </button>
          </>
        )}
        <Link to="/" className="Success_button">Retour à l'accueil</Link>
      </div>
    </main>
  );
}
