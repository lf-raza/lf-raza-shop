
import { supabase } from "../lib/supabaseClient";
import "../styles/SignUp.css";
import { useState } from "react";

function SignUp({ onSignUpSuccess }) {

  const [formData, setFormData] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    birthdate: "",
    newsletterAccepted: false,
    termsAccepted: false,
  });

  const [errorSignUp, setErrorSignUp] = useState("");
  const [signingUp, setSigningUp] = useState(false);

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (signingUp) return;

    setErrorSignUp("");

    const normalizedEmail = formData.email.trim().toLowerCase();

    // Vérification des champs obligatoires
    if (
      !formData.firstname.trim() ||
      !formData.lastname.trim() ||
      !normalizedEmail
    ) {
      setErrorSignUp(
        "Tous les champs obligatoires doivent être remplis."
      );
      return;
    }

    // Vérification du format de l'email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(normalizedEmail)) {
      setErrorSignUp(
        "Le format de l'adresse email n'est pas valide."
      );
      return;
    }

    // Acceptation des CGV
    if (!formData.termsAccepted) {
      setErrorSignUp("Vous devez accepter les CGV.");
      return;
    }

    // Vérification des mots de passe
    if (formData.password !== formData.confirmPassword) {
      setErrorSignUp(
        "Les mots de passe ne sont pas identiques."
      );
      return;
    }

    if (formData.password.length < 8) {
      setErrorSignUp(
        "Le mot de passe doit comporter au moins 8 caractères."
      );
      return;
    }

    setSigningUp(true);

    try {
      // Demande d'inscription auprès de Supabase Auth
      const { error: signUpError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: formData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/LoginPage`,
          data: {
            firstname: formData.firstname.trim(),
            lastname: formData.lastname.trim(),
            phone: formData.phone.trim(),
            birthdate: formData.birthdate || null,
            newsletterAccepted: formData.newsletterAccepted,
            termsAccepted: formData.termsAccepted,
          },
        },
      });

      if (signUpError) {
        console.error("Erreur inscription :", signUpError);

        // Ne pas divulguer l'existence éventuelle d'un compte
        if (
          signUpError.status === 429 ||
          signUpError.code === "over_email_send_rate_limit"
        ) {
          setErrorSignUp(
            "Trop de tentatives. Veuillez réessayer un peu plus tard."
          );
        } else {
          setErrorSignUp(
            "Impossible de traiter votre inscription pour le moment. " +
            "Veuillez réessayer."
          );
        }

        return;
      }

      // Ne pas considérer une réponse sans erreur
      // comme une preuve de création effective du compte.

      // Effacer les mots de passe du formulaire
      setFormData((previous) => ({
        ...previous,
        password: "",
        confirmPassword: "",
      }));

      // Revenir au formulaire de connexion
      // et afficher le message de vérification email.
      onSignUpSuccess();

    } catch (error) {
      console.error("Erreur inattendue inscription :", error);

      setErrorSignUp(
        "Une erreur est survenue. Veuillez réessayer."
      );
    } finally {
      setSigningUp(false);
    }
  };

  return (
    <main className="ContactForm">

      <h1>Créer mon compte</h1>

      <form onSubmit={handleSignUp}>

        <div className="SignUp_field">
          <label htmlFor="firstname">Prénom</label>
          <input
            id="firstname"
            type="text"
            name="firstname"
            value={formData.firstname}
            onChange={handleChange}
            placeholder="Votre prénom"
            required
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="lastname">Nom</label>
          <input
            id="lastname"
            type="text"
            name="lastname"
            value={formData.lastname}
            onChange={handleChange}
            placeholder="Votre nom"
            required
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Votre mail"
            required
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="phone">Téléphone</label>
          <input
            id="phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="Votre numéro de téléphone"
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Votre mot de passe"
            required
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="confirmPassword">
            Confirmez votre mot de passe
          </label>
          <input
            id="confirmPassword"
            type="password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirmez votre mot de passe"
            required
          />
        </div>

        <div className="SignUp_field">
          <label htmlFor="birthdate">
            Date d'anniversaire
          </label>
          <input
            id="birthdate"
            type="date"
            name="birthdate"
            value={formData.birthdate}
            onChange={handleChange}
            placeholder="DD/MM/AAAA"
          />
        </div>

        <div className="SignUp_field">
          <label>
            <input
              type="checkbox"
              name="newsletterAccepted"
              checked={formData.newsletterAccepted}
              onChange={handleChange}
            />
            J’accepte de recevoir les offres et nouveautés L&F RAZA.
          </label>
        </div>

        <div className="SignUp_field">
          <label>
            <input
              type="checkbox"
              name="termsAccepted"
              checked={formData.termsAccepted}
              onChange={handleChange}
            />
            En cochant cette case, j'accepte les CGV du site L&F RAZA.
          </label>
        </div>

        {errorSignUp && (
          <p className="SignUp_error" role="alert">
            {errorSignUp}
          </p>
        )}

        <button type="submit" disabled={signingUp}>
          {signingUp
            ? "Envoi en cours..."
            : "Créer mon compte"}
        </button>

      </form>
    </main>
  );
}

export default SignUp;
