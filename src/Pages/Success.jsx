
import { Link } from "react-router-dom";
import { useEffect } from "react";
import "../styles/Success.css";

export default function Success({ setCart }) {

  useEffect(() => {
    setCart([]);
    localStorage.removeItem("cart");
  }, [setCart]);

  return (
    <main className="Success">

      <div className="Success_card">

        {/* ICÔNE DE CONFIRMATION */}
        <div className="Success_icon" aria-hidden="true">
          ✓
        </div>

        {/* TITRE */}
        <h1>Paiement réussi !</h1>

        {/* MESSAGE */}
        <p className="Success_message">
          Merci pour votre commande !
          Votre paiement a bien été validé.
        </p>

        <p className="Success_email">
          Vous allez recevoir un email de confirmation
          prochainement.
        </p>

        {/* RETOUR À L'ACCUEIL */}
        <Link to="/" className="Success_button">
          Retour à l'accueil
        </Link>

      </div>

    </main>
  );
}
