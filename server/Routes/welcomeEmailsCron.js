
import express from "express";
import { supabase } from "../utils/supabaseClient.js";
import {
    welcomeCustomerEmail,
    signUpFormEmail
} from "../utils/sendMail.js";

const router = express.Router();

// Réserver un email avant l'envoi.
// La réservation est atomique : une seule exécution
// peut passer de NULL à une date de traitement.
async function reserveEmail(userId, sentColumn, processingColumn) {
    const reservedAt = new Date().toISOString();

    const { data, error } = await supabase
        .from("profiles")
        .update({
            [processingColumn]: reservedAt
        })
        .eq("user_id", userId)
        .is(sentColumn, null)
        .is(processingColumn, null)
        .select("user_id")
        .maybeSingle();

    if (error) throw error;

    return data ? reservedAt : null;
}

// Envoyer un email et enregistrer son résultat.
async function processEmail({
    userId,
    member,
    sentColumn,
    processingColumn,
    sendEmail
}) {
    const reservedAt = await reserveEmail(
        userId,
        sentColumn,
        processingColumn
    );

    if (!reservedAt) {
        return "Déjà envoyé ou en cours de traitement";
    }

    try {
        await sendEmail(member);

        // Le service SMTP a accepté l'envoi.
        const { data, error } = await supabase
            .from("profiles")
            .update({
                [sentColumn]: new Date().toISOString(),
                [processingColumn]: null
            })
            .eq("user_id", userId)
            .eq(processingColumn, reservedAt)
            .select("user_id")
            .maybeSingle();

        if (error) throw error;

        if (!data) {
            throw new Error(
                "Impossible de confirmer l'enregistrement de l'envoi."
            );
        }

        return "Email accepté et enregistré";

    } catch (error) {
        console.error("Erreur traitement email :", error);

        // On conserve processing_at pour examen manuel.
        // On évite ainsi un renvoi automatique si l'envoi
        // a réussi mais que l'enregistrement a échoué.
        return "Erreur : vérification manuelle nécessaire";
    }
}


router.get("/", async (req, res) => {
    try {
        // 1. Vérifier le secret du CRON
        const secret = process.env.CRON_SECRET;

        if (
            !secret ||
            req.headers.authorization !== `Bearer ${secret}`
        ) {
            return res.status(401).json({
                error: "Non autorisé."
            });
        }

        // 2. Rechercher les profils avec des emails en attente
        const { data: pendingProfiles, error: pendingError } =
            await supabase
                .from("profiles")
                .select(`
                    user_id,
                    firstname,
                    lastname,
                    email,
                    role,
                    welcome_email_sent_at,
                    signup_admin_email_sent_at
                `)
                .eq("role", "client")
                .or(
                    "and(welcome_email_sent_at.is.null,welcome_email_processing_at.is.null)," +
                    "and(signup_admin_email_sent_at.is.null,signup_admin_email_processing_at.is.null)"
                )
                .order("created_at", { ascending: true })
                .limit(100);

        if (pendingError) throw pendingError;

        console.log(
            `${pendingProfiles.length} profil(s) avec des emails à traiter.`
        );


        // 3. Détecter les réservations anciennes (plus de 30 min)
        const staleThreshold = new Date(
            Date.now() - 30 * 60 * 1000
        ).toISOString();

        const { data: stuckProfiles, error: stuckError } =
            await supabase
                .from("profiles")
                .select("user_id")
                .eq("role", "client")
                .or(
                    `welcome_email_processing_at.lt.${staleThreshold},` +
                    `signup_admin_email_processing_at.lt.${staleThreshold}`
                )
                .limit(100);

        if (stuckError) throw stuckError;

        console.log(
            `${stuckProfiles.length} profil(s) avec une réservation ancienne.`
        );


        // 3. Mode vérification : aucun email envoyé
        if (process.env.WELCOME_EMAIL_ENABLED !== "true") {
            return res.status(200).json({
                message: "CRON fonctionnel. Envois désactivés.",
                pendingCount: pendingProfiles.length,
                stuckCount: stuckProfiles.length
            });
        }

        // 4. Sécurité : limiter les envois au compte fictif
        const globalEnabled =
            process.env.WELCOME_EMAIL_GLOBAL_ENABLED === "true";

        const testUserId =
            process.env.WELCOME_EMAIL_TEST_USER_ID;

        if (!globalEnabled && !testUserId) {
            return res.status(503).json({
                error: "Aucun compte de test configuré."
            });
        }

        const profilesToProcess = globalEnabled
            ? pendingProfiles
            : pendingProfiles.filter(
                (profile) => profile.user_id === testUserId
            );

        const results = {
            examined: 0,
            unconfirmed: 0,
            customerSent: 0,
            adminSent: 0,
            errors: 0
        };

        // 5. Parcourir les clients
        for (const profile of profilesToProcess) {
            results.examined++;

            try {
                // Vérifier l'utilisateur auprès de Supabase Auth
                const { data: authData, error: authError } =
                    await supabase.auth.admin.getUserById(
                        profile.user_id
                    );

                if (authError || !authData?.user) {
                    throw authError ??
                        new Error("Utilisateur Auth introuvable.");
                }

                const user = authData.user;

                // Ne rien envoyer avant confirmation
                if (!user.email_confirmed_at) {
                    results.unconfirmed++;
                    continue;
                }

                if (
                    !user.email ||
                    user.email.toLowerCase() !==
                        profile.email?.toLowerCase()
                ) {
                    throw new Error(
                        "Email Auth et profil incohérents."
                    );
                }

                const member = {
                    firstname: profile.firstname,
                    lastname: profile.lastname,
                    email: user.email
                };

                // 6. Email de bienvenue client
                const customerResult = await processEmail({
                    userId: user.id,
                    member,
                    sentColumn: "welcome_email_sent_at",
                    processingColumn: "welcome_email_processing_at",
                    sendEmail: welcomeCustomerEmail
                });

                if (customerResult === "Email accepté et enregistré") {
                    results.customerSent++;
                }

                if (customerResult.startsWith("Erreur")) {
                    results.errors++;
                }

                // 7. Notification administrateur
                const adminResult = await processEmail({
                    userId: user.id,
                    member,
                    sentColumn: "signup_admin_email_sent_at",
                    processingColumn: "signup_admin_email_processing_at",
                    sendEmail: signUpFormEmail
                });

                if (adminResult === "Email accepté et enregistré") {
                    results.adminSent++;
                }

                if (adminResult.startsWith("Erreur")) {
                    results.errors++;
                }

            } catch (error) {
                results.errors++;
                console.error(
                    "Erreur traitement profil :",
                    error
                );
            }
        }

        return res.status(200).json({
            message: "Traitement CRON terminé.",
            ...results
        });

    } catch (error) {
        console.error("Erreur CRON bienvenue :", error);

        return res.status(500).json({
            error: "Erreur lors du traitement des emails."
        });
    }
});


export default router;
