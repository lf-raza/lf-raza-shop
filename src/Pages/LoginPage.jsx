
import { useNavigate, Navigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import SignUp from "./SignUp";
import "../styles/LoginPage.css";

function LoginPage({
  user,
  profile,
  loadingUser,
  loadingProfile,
  checkUserIdentity
}) {

  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const showSignUp = searchParams.get("signup") === "true";

  // Afficher un message après une demande d'inscription
  const [signupNotice, setSignupNotice] = useState(false);

  const [formLoginData, setFormLoginData] = useState({
    email: "",
    password: "",
  });

  const [loginError, setLoginError] = useState("");

  console.log("user :", user);
  console.log("profile :", profile);
  console.log("role :", profile?.role);

  if (loadingUser || loadingProfile) {
    return <p>Chargement...</p>;
  }

  if (user && profile?.role === "admin") {
    return <Navigate to="/AdminPage" replace />;
  }

  if (user && profile?.role === "client") {
    return <Navigate to="/MyAccount" replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormLoginData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoginError("");

    const email = formLoginData.email.trim().toLowerCase();
    const password = formLoginData.password;

    console.log("email envoyé", email);
    console.log("mdp rempli", password.length > 0);

    const { data, error: signInError } =
      await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

    if (signInError) {
      setLoginError("Email ou mot de passe incorrect.");
      console.log(
        "Erreur Supabase authentification user:",
        signInError
      );
      return;
    }

    console.log("User connecté :", data.user);
    console.log("ID user connecté :", data.user.id);

    const { data: profileData, error: profileError } =
      await supabase
        .from("profiles")
        .select("*")
        .eq("user_id", data.user.id)
        .single();

    if (profileError || !profileData) {
      setLoginError(
        "Aucun profil n'est associé à ce compte."
      );
      console.log(
        "Erreur Supabase récupération table profiles:",
        profileError
      );
      return;
    }

    await checkUserIdentity();

    if (profileData.role === "admin") {
      navigate("/AdminPage");
    } else {
      navigate("/MyAccount");
    }
  };

  // Afficher le formulaire d'inscription
  if (showSignUp) {
    return (
      <SignUp
        onSignUpSuccess={() => {
          setSignupNotice(true);
          setSearchParams({}, { replace: true });
          setLoginError("");
        }}
      />
    );
  }

  return (
    <main className="LoginForm">

      <h1>Connectez-vous à votre compte</h1>

      {/* Message après une demande d'inscription */}
      {signupNotice && (
        <div
          className="LoginForm_signupNotice"
          role="status"
        >
          <strong>Vérifiez votre boîte mail</strong>

          <p>
            Si votre demande d'inscription peut être traitée,
            vous recevrez un email de confirmation.
            Après avoir confirmé votre adresse email,
            vous pourrez vous connecter.
          </p>

          <p>
            Si vous possédez déjà un compte,
            vous pouvez vous connecter ou
            réinitialiser votre mot de passe.
          </p>
        </div>
      )}

      <form onSubmit={handleLogin}>

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="text"
          name="email"
          value={formLoginData.email}
          onChange={handleChange}
          placeholder="Votre mail"
          required
        />

        <label htmlFor="password">Mot de passe</label>
        <input
          id="password"
          type="password"
          name="password"
          value={formLoginData.password}
          onChange={handleChange}
          placeholder="Votre mot de passe"
          required
        />

        <div className="LoginForm_forgotPassword">
          <button
            type="button"
            onClick={() => navigate("/forgot-password")}
          >
            Mot de passe oublié ?
          </button>
        </div>

        {loginError && (
          <p className="error-message" role="alert">
            {loginError}
          </p>
        )}

        <button type="submit">
          Se connecter
        </button>

      </form>

      <p className="LoginForm_signup">
        Vous n'avez pas encore de compte ?{" "}
        <button
          type="button"
          onClick={() => {
            setSignupNotice(false);
            setSearchParams({ signup: "true" });
          }}
        >
          Créer un compte
        </button>
      </p>

    </main>
  );
}

export default LoginPage;
