
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import "../styles/ResetPassword.css";

function ResetPassword() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [checking, setChecking] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;

    const params = new URLSearchParams(
      window.location.hash.substring(1)
    );

    const query = new URLSearchParams(
      window.location.search
    );

    if (params.get("error") || query.get("error")) {
      setErrorMessage(
        "Ce lien est invalide ou a expiré. Demandez un nouveau lien."
      );
      setChecking(false);
      return;
    }

    // Supabase indique que le lien est un lien de récupération.
    const recoveryLink = params.get("type") === "recovery";

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        if (!active) return;

        if (event === "PASSWORD_RECOVERY" && session) {
          setRecoveryReady(true);
          setErrorMessage("");
          setChecking(false);
        }
      });

    // Utile lorsque Supabase a déjà traité le lien
    // avant le montage de cette page.
    const checkRecovery = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (!active) return;

      if (recoveryLink && !error && data.session) {
        setRecoveryReady(true);
        setErrorMessage("");
      }

      setChecking(false);
    };

    checkRecovery();

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (saving || !recoveryReady) return;

    setErrorMessage("");

    if (password.length < 8) {
      setErrorMessage(
        "Le mot de passe doit comporter au moins 8 caractères."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Les mots de passe ne correspondent pas.");
      return;
    }

    setSaving(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setSuccess(true);
      setRecoveryReady(false);
      setPassword("");
      setConfirmPassword("");

      // Fermer la session de récupération
      const { error: logoutError } =
        await supabase.auth.signOut({ scope: "local" });

      if (logoutError) {
        console.error("Erreur fermeture session :", logoutError);
      }

    } catch (error) {
      console.error("Erreur changement de mot de passe :", error);

      setErrorMessage(
        "Impossible de modifier le mot de passe. " +
        "Vérifiez votre lien ou demandez-en un nouveau."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="ResetPassword">

      <h1>Réinitialiser mon mot de passe</h1>

      {checking ? (
        <p>Vérification du lien...</p>
      ) : success ? (
        <div className="ResetPassword_success" role="status">
          <strong>Mot de passe modifié avec succès !</strong>
          <p>Vous pouvez maintenant vous reconnecter.</p>
          <button
            type="button"
            onClick={() => navigate("/LoginPage")}
          >
            Se connecter
          </button>
        </div>
      ) : recoveryReady ? (
        <form onSubmit={handleResetPassword}>

          <label htmlFor="new-password">
            Nouveau mot de passe
          </label>
          <input
            id="new-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />

          <label htmlFor="confirm-new-password">
            Confirmer le nouveau mot de passe
          </label>
          <input
            id="confirm-new-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            minLength={8}
            required
          />

          {errorMessage && (
            <p className="ResetPassword_error" role="alert">
              {errorMessage}
            </p>
          )}

          <button type="submit" disabled={saving}>
            {saving ? "Enregistrement..." : "Modifier mon mot de passe"}
          </button>
        </form>
      ) : (
        <div className="ResetPassword_error" role="alert">
          {errorMessage ||
            "Aucune récupération valide détectée. " +
            "Demandez un nouveau lien depuis la page de connexion."}
        </div>
      )}

    </main>
  );
}

export default ResetPassword;
