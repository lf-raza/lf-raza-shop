
import express from "express";
import { supabase } from "../utils/supabaseClient.js";
import { processAccountDeletion } from "../scripts/processAccountDeletion.js";

const router = express.Router();


router.get("/", async (req, res) => {
    try {
        // 1. Vérification du secret
        const secret = process.env.CRON_SECRET;

        if (
            !secret ||
            req.headers.authorization !== `Bearer ${secret}`
        ) {
            return res.status(401).json({
                error: "Non autorisé."
            });
        }

        // 2. Récupération des demandes pending
        const { data: requests, error } = await supabase
            .from("account_deletion_requests")
            .select("user_id")
            .eq("status", "pending")
            .order("created_at", { ascending: true })
            .limit(20);

        if (error) throw error;

        // 3. Mode désactivé : observation uniquement
        if (process.env.ACCOUNT_DELETION_ENABLED !== "true") {
            return res.status(200).json({
                message: "CRON fonctionnel. Suppressions désactivées.",
                pendingCount: requests.length
            });
        }

        // 4. Choisir mode test ou global
        const globalEnabled =
            process.env.ACCOUNT_DELETION_GLOBAL_ENABLED === "true";

        const testUserId =
            process.env.ACCOUNT_DELETION_TEST_USER_ID;

        if (!globalEnabled && !testUserId) {
            return res.status(503).json({
                error: "Aucun compte de test autorisé."
            });
        }

        const requestsToProcess = globalEnabled
            ? requests
            : requests.filter(
                (request) => request.user_id === testUserId
            );

        const results = {
            examined: 0,
            deleted: 0,
            blocked: 0,
            errors: 0
        };

        // 5. Traiter chaque demande
        for (const request of requestsToProcess) {
            results.examined++;

            try {
                const result = await processAccountDeletion(
                    request.user_id
                );

                if (result === "Suppression du compte terminée.") {
                    results.deleted++;
                } else if (result.startsWith("Suppression bloquée")) {
                    results.blocked++;
                }

            } catch (error) {
                results.errors++;
                console.error(
                    "Erreur traitement suppression :",
                    error
                );
            }
        }

        return res.status(200).json({
            message: "Traitement des suppressions terminé.",
            ...results
        });

    } catch (error) {
        console.error("Erreur CRON suppression :", error);

        return res.status(500).json({
            error: "Erreur lors du traitement des demandes."
        });
    }
});


export default router;
