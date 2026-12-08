import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import { supabase } from "../utils/supabaseClient.js";
import { checkPromoCode } from "../utils/promoCodeUtils.js";

const router = express.Router();

dotenv.config({ path: "./.env" });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
const FRONTEND_URL = process.env.FRONTEND_URL;



router.post("/create-checkout-session", async (req, res) => {
    try {
        const {cart, deliveryMethod, promoCode, acceptedCGV} = req.body;

        // Vérification de l'acceptation des CGU/CGV
        if (acceptedCGV !== true) {
        return res.status(400).json({
            error: "Vous devez accepter les CGU et CGV avant de payer."
        });
        }

        // Version des CGV acceptées et date d'acceptation
        const cgvVersion = "2026-11-21";
        const cgvAcceptedAt = new Date().toISOString();

        if (!cart || !Array.isArray(cart) || cart.length === 0) {
            return res.status(400).json({ error: "Panier vide ou invalide" });
        }

        
        const secureCart = [];
        const quantitiesByProduct = new Map();

        for (const item of cart) {
            if (
                !Number.isSafeInteger(item.id) ||
                item.id <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0
            ) {
                return res.status(400).json({
                    error: "Produit ou quantité invalide."
                });
            }

            quantitiesByProduct.set(
                item.id,
                (quantitiesByProduct.get(item.id) || 0) + item.quantity
            );
        }

        for (const [productId, quantity] of quantitiesByProduct) {
            const { data: product, error: productError } = await supabase
                .from("products")
                .select("id, name, price, stock, status, product_category_id")
                .eq("id", productId)
                .single();

            if (productError || !product) {
                return res.status(400).json({
                    error: "Produit introuvable ou indisponible."
                });
            }

            if (product.status !== 1) {
                return res.status(400).json({
                    error: `${product.name} n'est pas disponible à la vente.`
                });
            }

            if (quantity > product.stock) {
                return res.status(400).json({
                    error: `Stock insuffisant pour ${product.name}. Stock disponible : ${product.stock}.`
                });
            }

            const price = Number(product.price);

            if (!Number.isFinite(price) || price < 0) {
                return res.status(500).json({
                    error: "Prix du produit invalide."
                });
            }

            const priceCents = Math.round(price * 100);

            secureCart.push({
                id: product.id,
                name: product.name,
                quantity,
                priceCents,
                product_category_id: product.product_category_id
            });
        }

        // Vérifier si le panier contient des produits traiteur
        const hasCatering = secureCart.some(
            item => item.product_category_id === 3
        );

        const hasOtherProducts = secureCart.some(
            item => item.product_category_id !== 3
        );

        // Interdire l'expédition si le panier contient
        // uniquement des produits traiteur
        if (hasCatering && !hasOtherProducts && deliveryMethod === "shipping") {
            return res.status(400).json({
                error: "Les produits traiteur sont disponibles uniquement en retrait sur rendez-vous."
            });
        }

        const cartTotalCents = secureCart.reduce(
            (acc, item) => acc + item.priceCents * item.quantity,
            0
        );

        const cartTotal = cartTotalCents / 100;

        //promo
        let discountAmount = 0;
        let appliedPromoCode = "";

        if (promoCode) {
            const promoResult = await checkPromoCode({
                code : promoCode,
                cartTotal,
            });

            if (promoResult.isValid) {
                discountAmount = promoResult.discountAmount;
                appliedPromoCode = promoResult.promo.code
            }
        }

        let discounts = [];

        if (discountAmount > 0) {
            const coupon = await stripe.coupons.create({
                amount_off: Math.round(discountAmount * 100),
                currency: "eur",
                duration: "once",
                name: appliedPromoCode || "Code promo",
            });

            discounts = [{coupon: coupon.id}];
        }

        //Livraison avec lineItems.push()
        const {data: deliveryData, error: deliveryError} = await supabase 
            .from("delivery_methods")
            .select("code, label, price_cents")
            .eq("code", deliveryMethod)
            .eq("active", true)
            .maybeSingle();

        if (deliveryError) {
        console.error("Erreur Supabase livraison :", deliveryError);

        return res.status(500).json({
            message: "Erreur lors de la vérification de la livraison."
        });
        }

        if (!deliveryData) {
        return res.status(400).json({
            message: "Mode de livraison invalide."
        });
        }

        const deliveryPrice = deliveryData.price_cents / 100;

        const lineItems = secureCart.map((item) => ({
            price_data: {
                currency : "eur",
                product_data : {
                    name : item.name,
                    metadata: {
                        product_id: String(item.id),
                    },
                },
                unit_amount : item.priceCents,
            },
            quantity : item.quantity
        }));

        // Ajout livraison uniquement si elle est payante
        if (deliveryData.price_cents > 0) {
            lineItems.push({
                price_data: {
                    currency: "eur",
                    product_data: {
                        name: deliveryData.label || "Livraison",
                        metadata: {
                            type: "delivery"
                        }
                    },
                    unit_amount: deliveryData.price_cents,
                },
                quantity: 1,
            });
        }

        let userId = null;

        const authorizationHeader = req.headers.authorization;

        if(authorizationHeader?.startsWith("Bearer ")) {
            const token = authorizationHeader.replace("Bearer ","");
        
            const {data: {user}, error:userError} = await supabase.auth.getUser(token);

            
            if (userError || !user) {
                return res.status(401).json({error: "Votre session est expirée",});
            }

            userId = user.id;
        } 
        
        const metadata = {
            promo_code: appliedPromoCode || "",
            discount_amount: discountAmount.toString(),
            delivery_method: deliveryMethod || "",
            delivery_price: deliveryPrice.toString(),
            subtotal_amount: cartTotal.toString(),
            cgv_version: cgvVersion,
            cgv_accepted_at: cgvAcceptedAt,
        };

        if (userId) {
            metadata.user_id = userId;
        }


        const session = await stripe.checkout.sessions.create ({
            mode : "payment",
            line_items : lineItems,
            discounts: discounts,
            metadata: metadata,
            billing_address_collection: "required",
            phone_number_collection: {
                enabled: true
            },
            success_url: `${FRONTEND_URL}/Success`,
            cancel_url: `${FRONTEND_URL}/Cart`,
        }); 

        res.json({ url : session.url});
       
    } catch(error) {
        console.error("erreur backend strip", error);
        res.status(500).json({error : "Erreur création session stripe"});
    };

});

export default router;