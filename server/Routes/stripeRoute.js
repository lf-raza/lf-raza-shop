import express from "express";
import Stripe from "stripe";
import dotenv from "dotenv";
import { supabase } from "../utils/supabaseClient.js";
import { checkPromoCode } from "../utils/promoCodeUtils.js";
import { randomBytes, createHash } from "node:crypto";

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

        // Générer une preuve de retour de paiement
        const checkoutProof = randomBytes(32).toString("hex");

        metadata.return_hash = createHash("sha256")
            .update(checkoutProof)
            .digest("hex");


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

        res.set("Cache-Control", "no-store");

        return res.json({
            url: session.url,
            sessionId: session.id,
            checkoutProof
        });
       
    } catch(error) {
        console.error("erreur backend strip", error);
        res.status(500).json({error : "Erreur création session stripe"});
    };

});

function purchaseLines(lines, total) {
  const items = [];
  let shipping = 0;
  let sum = 0;

  for (const line of lines) {
    const product = line.price?.product;
    const cents = line.amount_total;
    const qty = line.quantity;

    if (
      !Number.isSafeInteger(cents) ||
      cents < 0 ||
      !Number.isSafeInteger(qty) ||
      qty < 1 ||
      line.currency !== "eur"
    ) {
      throw new Error("Ligne invalide");
    }

    sum += cents;

    // Identifier les frais de livraison
    if (product?.metadata?.type === "delivery") {
      shipping += cents;
      continue;
    }

    const id = product?.metadata?.product_id;
    const name = product?.name;

    if (!id || !name) {
      throw new Error("Produit inconnu");
    }

    // Calcul du prix unitaire après remise
    const unit = Math.floor(cents / qty);
    const rest = cents % qty;

    items.push({
      id,
      name,
      price: unit / 100,
      quantity: qty - rest
    });

    if (rest) {
      items.push({
        id,
        name,
        price: (unit + 1) / 100,
        quantity: rest
      });
    }
  }

  if (!items.length || sum !== total) {
    throw new Error("Total incohérent");
  }

  return {
    items,
    shipping: shipping / 100,
    totalPaid: total / 100
  };
}

router.post("/confirm-checkout", async (req, res) => {

  res.set("Cache-Control", "no-store");

  const { sessionId, checkoutProof } = req.body ?? {};

  const refused = () =>
    res.status(403).json({
      state: "unverified"
    });

  // 1. Vérifier les données reçues
  if (
    typeof sessionId !== "string" ||
    !/^cs_[A-Za-z0-9_]{5,240}$/.test(sessionId) ||
    typeof checkoutProof !== "string" ||
    !/^[a-f0-9]{64}$/.test(checkoutProof)
  ) {
    return refused();
  }

  try {

    // 2. Récupérer la session directement chez Stripe
    const session =
      await stripe.checkout.sessions.retrieve(sessionId);

    // 3. Vérifier la preuve de retour
    const hash = createHash("sha256")
      .update(checkoutProof)
      .digest("hex");

    if (
      session.metadata?.return_hash !== hash ||
      session.mode !== "payment" ||
      session.currency !== "eur" ||
      session.status === "expired"
    ) {
      return refused();
    }

    // 4. Vérifier que le paiement est confirmé
    if (
      session.status !== "complete" ||
      session.payment_status !== "paid"
    ) {
      return res.status(202).json({
        state: "pending"
      });
    }

    // 5. Récupérer la commande dans Supabase
    const { data: order, error } = await supabase
      .from("orders")
      .select("id, total_amount, status")
      .eq("stripe_session_id", session.id)
      .maybeSingle();

    if (error) {
      throw error;
    }

    // Le webhook n'a peut-être pas encore terminé
    if (!order) {
      return res.status(202).json({
        state: "pending"
      });
    }

    // 6. Vérifier la cohérence de la commande
    if (
      !["paid", "delivered"].includes(order.status) ||
      order.total_amount == null ||
      Math.round(Number(order.total_amount) * 100)
        !== session.amount_total
    ) {
      return res.status(409).json({
        state: "unverified"
      });
    }

    // 7. Récupérer les produits pour le tracking
    let purchase = null;

    try {
      const lines =
        await stripe.checkout.sessions.listLineItems(
          session.id,
          {
            limit: 100,
            expand: ["data.price.product"]
          }
        );

      if (lines.has_more) {
        throw new Error("Liste incomplète");
      }

      purchase = {
        orderId: String(order.id),
        ...purchaseLines(
          lines.data,
          session.amount_total
        )
      };

    } catch {
      console.warn(
        "Commande confirmée, détails de suivi indisponibles"
      );
    }

    // 8. Retourner les informations au frontend
    return res.json({
      state: "paid",
      purchase
    });

  } catch (error) {

    if (error.code === "resource_missing") {
      return refused();
    }

    console.error(
      "Erreur de vérification du paiement",
      error.type ?? "serveur"
    );

    return res.status(503).json({
      state: "unavailable"
    });
  }
});

export default router;