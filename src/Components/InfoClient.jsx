
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import "../styles/InfoClient.css";

/* ==========================================
   VALEURS INITIALES DU FORMULAIRE
========================================== */

const emptyProfileForm = {
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    birthdate: "",
    newsletterAccepted: false,
};

const getProfileForm = (profile) => ({
    firstname: profile?.firstname ?? "",
    lastname: profile?.lastname ?? "",
    email: profile?.email ?? "",
    phone: profile?.phone ?? "",
    birthdate: profile?.birthdate ?? "",
    newsletterAccepted: profile?.newsletter_accepted ?? false,
});

function InfoClient({ profile, setProfile }) {

    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const [profileForm, setProfileForm] =
        useState(emptyProfileForm);

    /* ==========================================
       CHARGEMENT DU PROFIL
    ========================================== */

    useEffect(() => {
        if (profile && !isEditing) {
            setProfileForm(getProfileForm(profile));
        }
    }, [profile, isEditing]);

    /* ==========================================
       MODIFICATION DES CHAMPS
    ========================================== */

    const handleChange = (e) => {
        const { name, value, checked, type } = e.target;

        setProfileForm((currentProfileForm) => ({
            ...currentProfileForm,
            [name]: type === "checkbox"
                ? checked
                : value,
        }));
    };

    /* ==========================================
       OUVRIR LE FORMULAIRE
    ========================================== */

    const handleEdit = () => {
        setProfileForm(getProfileForm(profile));

        setMessage("");
        setErrorMessage("");

        setIsEditing(true);
    };

    /* ==========================================
       ANNULER LES MODIFICATIONS
    ========================================== */

    const handleCancel = () => {
        setProfileForm(getProfileForm(profile));

        setMessage("");
        setErrorMessage("");

        setIsEditing(false);
    };

    /* ==========================================
       ENREGISTREMENT DES INFORMATIONS
    ========================================== */

    const handleSaveChanges = async (e) => {
        e.preventDefault();

        if (!profile || saving) return;

        setSaving(true);
        setMessage("");
        setErrorMessage("");

        try {

            /* ==================================
               VÉRIFICATION UTILISATEUR
            ================================== */

            const {
                data: { user },
                error: userError,
            } = await supabase.auth.getUser();

            if (userError || !user) {
                throw new Error(
                    "Vous devez être connecté pour modifier votre profil."
                );
            }

            if (profile.user_id !== user.id) {
                throw new Error(
                    "Impossible de modifier ce profil."
                );
            }

            const newEmail = profileForm.email
                .trim()
                .toLowerCase();

            const currentEmail = (user.email ?? "")
                .trim()
                .toLowerCase();

            if (!newEmail) {
                throw new Error(
                    "Veuillez renseigner une adresse email."
                );
            }

            const emailChanged = newEmail !== currentEmail;

            /* ==================================
               1. ENREGISTREMENT DU PROFIL
               SANS MODIFIER L'EMAIL
            ================================== */

            const {
                data: updatedProfile,
                error: profileError,
            } = await supabase
                .from("profiles")
                .update({
                    firstname: profileForm.firstname.trim(),
                    lastname: profileForm.lastname.trim(),
                    phone: profileForm.phone.trim(),
                    birthdate: profileForm.birthdate || null,
                    newsletter_accepted:
                        profileForm.newsletterAccepted,
                })
                .eq("user_id", user.id)
                .select()
                .single();

            if (profileError) {
                throw profileError;
            }

            setProfile(updatedProfile);

            /* ==================================
               2. CHANGEMENT EMAIL
               VIA SUPABASE AUTH
            ================================== */

            if (emailChanged) {

                const { error: emailError } =
                    await supabase.auth.updateUser({
                        email: newEmail,
                    });

                if (emailError) {
                    setErrorMessage(
                        "Vos autres informations ont été enregistrées, " +
                        "mais le changement d'email a échoué : " +
                        emailError.message
                    );

                    return;
                }

                setMessage(
                    "Vos informations ont été enregistrées. " +
                    "Une demande de changement d'adresse email " +
                    "a été envoyée. Consultez vos emails pour " +
                    "confirmer la modification."
                );

            } else {
                setMessage(
                    "Vos informations ont été enregistrées avec succès."
                );
            }

            setIsEditing(false);

        } catch (error) {
            console.error(
                "Erreur modification du profil :",
                error
            );

            setErrorMessage(
                error.message ||
                "Impossible d'enregistrer les modifications."
            );

        } finally {
            setSaving(false);
        }
    };

    /* ==========================================
       FORMATAGE DE LA DATE
    ========================================== */

    const formatBirthdate = (date) => {
        if (!date) return "Non renseignée";

        const parts = date.split("-");

        if (parts.length !== 3) return date;

        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    };

    /* ==========================================
       AFFICHAGE
    ========================================== */

    return (
        <div className="InfoClient">

            {/* BOUTON MODIFIER */}

            {!isEditing && (
                <button
                    type="button"
                    onClick={handleEdit}
                >
                    Modifier les informations
                </button>
            )}

            <h1>Informations client</h1>

            {/* MESSAGES */}

            {message && (
                <p
                    className="InfoClient_message"
                    role="status"
                >
                    {message}
                </p>
            )}

            {errorMessage && (
                <p
                    className="InfoClient_message InfoClient_error"
                    role="alert"
                >
                    {errorMessage}
                </p>
            )}

            {/* ==================================
                MODE AFFICHAGE
            ================================== */}

            {!isEditing ? (

                <div className="InfoClient_affichage">

                    <p>
                        <strong>Prénom :</strong>
                        {profile?.firstname || "Non renseigné"}
                    </p>

                    <p>
                        <strong>Nom :</strong>
                        {profile?.lastname || "Non renseigné"}
                    </p>

                    <p>
                        <strong>Email :</strong>
                        {profile?.email || "Non renseigné"}
                    </p>

                    <p>
                        <strong>Numéro de téléphone :</strong>
                        {profile?.phone || "Non renseigné"}
                    </p>

                    <p>
                        <strong>Date de naissance :</strong>
                        {formatBirthdate(profile?.birthdate)}
                    </p>

                    <p>
                        <strong>Newsletter :</strong>
                        {profile?.newsletter_accepted
                            ? "Acceptée"
                            : "Refusée"}
                    </p>

                </div>

            ) : (

                /* ==================================
                   MODE MODIFICATION
                ================================== */

                <form
                    className="InfoClient_update"
                    onSubmit={handleSaveChanges}
                >

                    {/* PRÉNOM */}

                    <label htmlFor="firstname">
                        Prénom
                    </label>

                    <input
                        id="firstname"
                        type="text"
                        name="firstname"
                        value={profileForm.firstname}
                        onChange={handleChange}
                        placeholder="Votre prénom"
                        autoComplete="given-name"
                        required
                    />

                    {/* NOM */}

                    <label htmlFor="lastname">
                        Nom
                    </label>

                    <input
                        id="lastname"
                        type="text"
                        name="lastname"
                        value={profileForm.lastname}
                        onChange={handleChange}
                        placeholder="Votre nom"
                        autoComplete="family-name"
                        required
                    />

                    {/* EMAIL */}

                    <label htmlFor="email">
                        Email
                    </label>

                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={profileForm.email}
                        onChange={handleChange}
                        placeholder="Votre adresse email"
                        autoComplete="email"
                        required
                    />

                    {/* TÉLÉPHONE */}

                    <label htmlFor="phone">
                        Téléphone
                    </label>

                    <input
                        id="phone"
                        type="tel"
                        name="phone"
                        value={profileForm.phone}
                        onChange={handleChange}
                        placeholder="Votre numéro de téléphone"
                        autoComplete="tel"
                    />

                    {/* DATE DE NAISSANCE */}

                    <label htmlFor="birthdate">
                        Date de naissance
                    </label>

                    <input
                        id="birthdate"
                        type="date"
                        name="birthdate"
                        value={profileForm.birthdate}
                        onChange={handleChange}
                        autoComplete="bday"
                    />

                    {/* NEWSLETTER */}

                    <label>
                        <input
                            type="checkbox"
                            name="newsletterAccepted"
                            checked={profileForm.newsletterAccepted}
                            onChange={handleChange}
                        />

                        J’accepte de recevoir les offres et
                        nouveautés L&F RAZA.
                    </label>

                    {/* BOUTONS */}

                    <div className="saveButton">

                        <button
                            type="submit"
                            disabled={saving}
                        >
                            {saving
                                ? "Enregistrement..."
                                : "Enregistrer les modifications"}
                        </button>

                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                        >
                            Annuler les modifications
                        </button>

                    </div>

                </form>
            )}

        </div>
    );
}

export default InfoClient;
