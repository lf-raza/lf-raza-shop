
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { supabase } from "../utils/supabaseClient.js";

export async function processAccountDeletion(userId) {
    if (
        !userId ||
        !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(userId)
    ) {
        throw new Error("Identifiant utilisateur UUID invalide.");
    }

    // 1. Réserver la demande pour éviter deux traitements simultanés
    const { data: request, error: requestError } =
        await supabase
            .from("account_deletion_requests")
            .update({ status: "processing" })
            .eq("user_id", userId)
            .eq("status", "pending")
            .select("user_id")
            .maybeSingle();

    if (requestError) throw requestError;

    if (!request) {
        return "Aucune demande pending disponible.";
    }

    // 2. Vérifier qu'il n'existe aucune commande
    const { count, error: ordersError } =
        await supabase
            .from("orders")
            .select("id", {
                count: "exact",
                head: true
            })
            .eq("user_id", userId);

    if (ordersError || count === null) {
        throw ordersError ?? new Error(
            "Impossible de vérifier les commandes."
        );
    }

    if (count > 0) {
        // Revenir en attente sans supprimer le compte
        const { error: resetError } = await supabase
            .from("account_deletion_requests")
            .update({ status: "pending" })
            .eq("user_id", userId)
            .eq("status", "processing");

        if (resetError) throw resetError;

        return `Suppression bloquée : ${count} commande(s).`;
    }

    // 3. Supprimer l'utilisateur Auth
    // Le profil associé est supprimé par ON DELETE CASCADE
    const { error: deleteError } =
        await supabase.auth.admin.deleteUser(userId);

    if (deleteError) throw deleteError;

    console.log("Compte Auth supprimé :", userId);

    // 4. Vérifier la disparition du profil
    const { data: remainingProfile, error: profileError } =
        await supabase
            .from("profiles")
            .select("id")
            .eq("user_id", userId)
            .maybeSingle();

    if (profileError) throw profileError;

    if (remainingProfile) {
        throw new Error(
            "Compte Auth supprimé, mais profil encore présent."
        );
    }

    // 5. Nettoyer la demande
    const { error: cleanupError } =
        await supabase
            .from("account_deletion_requests")
            .delete()
            .eq("user_id", userId)
            .eq("status", "processing");

    if (cleanupError) throw cleanupError;

    return "Suppression du compte terminée.";
}

// Conserver l'exécution manuelle depuis le terminal
const isDirectExecution =
    process.argv[1] &&
    resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectExecution) {
    processAccountDeletion(process.argv[2])
        .then((result) => console.log(result))
        .catch((error) => {
            console.error("Erreur suppression :", error);
            process.exitCode = 1;
        });
}
