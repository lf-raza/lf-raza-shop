import express from "express";
import { supabase } from "../utils/supabaseClient.js";

const router = express.Router();

router.post(
    "/",
    async (req, res) => {
        try {
            const authorization = req.headers.authorization ?? "";

            const token = authorization.startsWith("Bearer ")
                ? authorization.slice(7)
                : null;

            if (!token) {
                return res.status(401).json({
                    error: "Vous devez être connecté."
                });
            }

            // Vérifier l'utilisateur auprès de Supabase Auth.
            const { data: { user }, error: authError } =
                await supabase.auth.getUser(token);

            if (authError || !user) {
                return res.status(401).json({
                    error: "Session invalide ou expirée."
                });
            }

            if (req.body?.confirmation !== "SUPPRIMER") {
                return res.status(400).json({
                    error: "Confirmation invalide."
                });
            }

            // Vérifier les commandes encore en cours
            const { data: activeOrders, error: ordersError } =
                await supabase
                    .from("orders")
                    .select("id, status")
                    .eq("user_id", user.id)
                    .in("status", ["paid", "processing", "shipped"]);

            if (ordersError) {
                throw ordersError;
            }

            const hasActiveOrders = activeOrders.length > 0;

            // Le user_id vient du jeton vérifié,
            // jamais d'un identifiant fourni par le navigateur.
            const { error: requestError } = await supabase
                .from("account_deletion_requests")
                .upsert(
                    {
                        user_id: user.id,
                        status: "pending"
                    },
                    {
                        onConflict: "user_id",
                        ignoreDuplicates: true
                    }
                );

            if (requestError) {
                console.error("Erreur demande suppression :", requestError);

                return res.status(500).json({
                    error: "Impossible d'enregistrer la demande."
                });
            }

            return res.status(202).json({
                message: hasActiveOrders
                    ? "Votre demande a été enregistrée. Elle sera traitée en tenant compte de vos commandes en cours."
                    : "Votre demande de suppression a été enregistrée.",
                hasActiveOrders
            });

        } catch(error) {
            console.error("Erreur suppression compte :", error);

            return res.status(500).json({
                error: "Une erreur est survenue."
            });      
        };

        
    }
);

export default router;