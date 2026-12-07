import express from "express";
import { checkPromoCode } from "../utils/promoCodeUtils.js";

const router = express.Router();

router.post("/check", async (req, res) => {
    try {
        const {promoCode, totalCartPrice,} = req.body;

        const result = await checkPromoCode({
            code: promoCode, 
            cartTotal: Number(totalCartPrice)
        })

        if (!result.isValid) {
            return res.status(400).json(result)
        }

        res.json(result);

    } catch (error) {
        console.error("erreur promo check", error);
        res.status(500).json({error : "Erreur serveur code promo"});
    }
});

export default router;

