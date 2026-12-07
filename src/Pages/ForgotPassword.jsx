
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "../styles/ForgotPassword.css";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleResetRequest = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");
    setErrorMessage("");
    setLoading(true);

    try {
      const normalizedEmail = email.trim().toLowerCase();

      const { error } = await supabase.auth.resetPasswordForEmail(
        normalizedEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) {
        console.error("Erreur récupération :", error);

        setErrorMessage(
          error.status === 429
            ? "Trop de tentatives. Réessayez plus tard."
            : "Impossible de traiter votre demande pour le moment."
        );

        return;
      }

      setMessage(
        "Si un compte est associé à cette adresse, " +
        "vous recevrez un email contenant un lien " +
        "pour réinitialiser votre mot de passe."
      );

    } catch (error) {
      console.error("Erreur inattendue récupération :", error);

      setErrorMessage(
        "Une erreur est survenue. Veuillez réessayer."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="ForgotPassword">

      <h1>Mot de passe oublié ?</h1>

      <p className="ForgotPassword_intro">
        Indiquez votre adresse email pour recevoir
        un lien de réinitialisation.
      </p>

      <form onSubmit={handleResetRequest}>

        <label htmlFor="reset-email">
          Adresse email
        </label>

        <input
          id="reset-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Votre adresse email"
          autoComplete="email"
          required
        />

        {errorMessage && (
          <p className="ForgotPassword_error" role="alert">
            {errorMessage}
          </p>
        )}

        {message && (
          <p className="ForgotPassword_success" role="status">
            {message}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading
            ? "Envoi en cours..."
            : "Recevoir le lien de réinitialisation"}
        </button>

      </form>

      <button
        type="button"
        className="ForgotPassword_back"
        onClick={() => navigate("/login")}
      >
        Retour à la connexion
      </button>

    </main>
  );
}

export default ForgotPassword;
