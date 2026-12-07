
import express from "express";
import { timingSafeEqual } from "node:crypto";
import { retryOrderEmails } from "../utils/orderEmailService.js";

const router = express.Router();

router.get("/", async (req, res) => {

    // 1. Vérifier le secret de sécurité
    const secret = process.env.CRON_SECRET;
    const authorization = req.headers.authorization;

    if (!secret) {
        console.error("CRON_SECRET manquant");
        return res.status(500).json({
            message: "Configuration serveur manquante"
        });
    }

    const expected = Buffer.from(`Bearer ${secret}`);
    const received = Buffer.from(authorization || "");

    if (
        expected.length !== received.length ||
        !timingSafeEqual(expected, received)
    ) {
        return res.status(401).json({
            message: "Accès non autorisé"
        });
    }

    // 2. Lancer les relances
    try {
        const results = await retryOrderEmails();

        return res.status(200).json({
            success: true,
            ...results
        });

    } catch (error) {
        console.error("Erreur cron emails :", error);

        return res.status(500).json({
            success: false,
            message: "Erreur lors des relances"
        });
    }
});

export default router;
