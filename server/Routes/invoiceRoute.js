
import express from "express";

import { supabase } from "../utils/supabaseClient.js";

import { getInvoicePdf } from "../utils/invoiceService.js";

const router = express.Router();


// ==========================================
// TÉLÉCHARGER LA FACTURE D'UNE COMMANDE
// ==========================================

router.get("/:orderId/download", async (req, res) => {

    try {

        // 1. Récupérer l'identifiant de la commande
        const orderId = Number(req.params.orderId);

        if (!Number.isSafeInteger(orderId) || orderId <= 0) {
            return res.status(400).json({
                message: "Identifiant de commande invalide"
            });
        }

        // 2. Récupérer le token utilisateur
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Connexion requise"
            });
        }

        const token = authorization.slice(7).trim();

        // 3. Vérifier l'utilisateur auprès de Supabase Auth
        const { data: authData, error: authError } =
            await supabase.auth.getUser(token);

        if (authError || !authData?.user) {
            return res.status(401).json({
                message: "Session invalide"
            });
        }

        const userId = authData.user.id;

        // 4. Vérifier que la commande existe
        const { data: order, error: orderError } =
            await supabase
                .from("orders")
                .select("id, user_id")
                .eq("id", orderId)
                .maybeSingle();

        if (orderError) {
            throw orderError;
        }

        if (!order) {
            return res.status(404).json({
                message: "Commande introuvable"
            });
        }

        // 5. Vérifier le rôle administrateur
        const { data: profile, error: profileError } =
            await supabase
                .from("profiles")
                .select("role")
                .eq("user_id", userId)
                .maybeSingle();

        if (profileError) {
            throw profileError;
        }

        const isAdmin = profile?.role === "admin";

        const isOwner = order.user_id === userId;

        // Interdire le téléchargement si non autorisé
        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                message: "Accès à cette facture interdit"
            });
        }

        // 6. Récupérer le PDF dans le bucket privé
        const invoicePdf = await getInvoicePdf(orderId);

        // 7. Envoyer le document au navigateur
        res.setHeader(
            "Content-Type",
            "application/pdf"
        );

        res.setHeader(
            "Content-Disposition",
            `attachment; filename="${invoicePdf.invoice_number}.pdf"`
        );

        res.setHeader(
            "Cache-Control",
            "no-store"
        );

        return res.send(invoicePdf.pdfBuffer);

    } catch (error) {

        console.error(
            "Erreur téléchargement facture :",
            error
        );

        return res.status(500).json({
            message: "Impossible de télécharger la facture"
        });
    }

});

export default router;
