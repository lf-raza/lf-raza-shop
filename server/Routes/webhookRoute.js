
import express from "express";
import Stripe from "stripe";

import {
    sendOrderEmail,
    sendAdminOrderEmail
} from "../utils/sendMail.js";

import { supabase } from "../utils/supabaseClient.js";

import { sendEmailOnce } from "../utils/orderEmailService.js";

import {
    createOrderInvoice,
    getInvoicePdf
} from "../utils/invoiceService.js";

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


// ==========================================
// WEBHOOK STRIPE
// ==========================================

router.post("/", async (req, res) => {

    const sig = req.headers["stripe-signature"];
    let event;

    // 1. Vérifier que l'événement vient de Stripe
    try {
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            process.env.STRIPE_WEBHOOK_SECRET
        );

    } catch (error) {

        console.error(
            "Erreur signature webhook Stripe :",
            error.message
        );

        return res.status(400).send(
            `Webhook Error : ${error.message}`
        );
    }


    // 2. Traiter uniquement les paiements Checkout
    if (event.type === "checkout.session.completed") {

        const session = event.data.object;

        try {

            // Paiement immédiatement confirmé uniquement
            if (session.payment_status !== "paid") {

                console.log(
                    "Paiement non confirmé :",
                    session.id
                );

                return res.json({ received: true });
            }


            // ==================================
            // 3. RÉCUPÉRER LES PRODUITS STRIPE
            // ==================================

            const lineItems =
                await stripe.checkout.sessions.listLineItems(
                    session.id,
                    {
                        limit: 100,
                        expand: ["data.price.product"]
                    }
                );


            if (lineItems.has_more) {
                throw new Error(
                    "Liste des articles Stripe incomplète"
                );
            }


            // ==================================
            // 4. RÉCUPÉRER LES MÉTADONNÉES
            // ==================================

            const userId =
                session.metadata?.user_id ?? null;

            const promoCode =
                session.metadata?.promo_code || null;

            const discountAmount = Number(
                session.metadata?.discount_amount || 0
            );

            const deliveryMethod =
                session.metadata?.delivery_method || null;

            const deliveryPrice = Number(
                session.metadata?.delivery_price || 0
            );

            const subtotalAmount = Number(
                session.metadata?.subtotal_amount || 0
            );

            const cgv_version =
                session.metadata?.cgv_version ?? null;

            const cgv_accepted_at =
                session.metadata?.cgv_accepted_at ?? null;

            const billingAddress =
                session.customer_details?.address;

            if (!billingAddress?.line1) {
                throw new Error(
                    "Adresse de facturation manquante"
                );
            }


            // ==================================
            // 5. PRÉPARER LA COMMANDE
            // ==================================

            const orderData = {

                customer_email:
                    session.customer_details?.email,

                customer_name:
                    session.customer_details?.name,

                customer_phone:
                    session.customer_details?.phone,

                total_amount: session.amount_total / 100,

                status: session.payment_status,

                stripe_session_id: session.id,

                stripe_payment_id: session.payment_intent,

                user_id: userId,

                subtotal_amount: subtotalAmount,

                discount_amount: discountAmount,

                promo_code: promoCode,

                delivery_method: deliveryMethod,

                delivery_price: deliveryPrice,

                cgv_version,

                cgv_accepted_at
            };


            // ==================================
            // 6. PRÉPARER LES ARTICLES
            // ==================================

            const itemsData = lineItems.data

                .filter(
                    item =>
                        item.price?.product?.metadata?.product_id
                )

                .map(item => ({

                    product_id: Number(
                        item.price.product.metadata.product_id
                    ),

                    quantity: item.quantity,

                    unit_price:
                        item.price.unit_amount / 100,

                    total_price:
                        item.amount_total / 100
                }));

            if (itemsData.length === 0) {
                throw new Error(
                    "Aucun produit identifié dans la commande"
                );
            }

            // Identifier les lignes Stripe sans product_id
            const unidentifiedItems = lineItems.data.filter(
                item => !item.price?.product?.metadata?.product_id
            );

            // Vérifier qu'il s'agit uniquement de frais de livraison
            const unexpectedItems = unidentifiedItems.filter(item => {
                const isDelivery = item.price?.product?.metadata?.type === "delivery";

                return !isDelivery;
            });

            if (unexpectedItems.length > 0) {
                throw new Error(
                    "Certains articles Stripe ne sont pas identifiés"
                );
            }


            // ==================================
            // 7. ENREGISTRER LA COMMANDE
            // ==================================

            const { data, error } = await supabase.rpc(
                "record_paid_order",
                {
                    p_order: orderData,
                    p_items: itemsData,
                    p_address: billingAddress
                }
            );

            if (error) {
                throw error;
            }

            if (!data?.order_id) {
                throw new Error(
                    "Identifiant de commande manquant"
                );
            }

            console.log(
                "Commande Supabase :",
                data.order_id
            );

            if (!data.created) {

                console.log(
                    "Commande déjà enregistrée :",
                    data.order_id
                );
            }


            // ==================================
            // 8. RÉSOUDRE UN ÉVENTUEL INCIDENT
            // ==================================

            try {

                const { error: resolveError } =
                    await supabase.rpc(
                        "resolve_order_incident",
                        {
                            p_session_id: session.id
                        }
                    );

                if (resolveError) {

                    console.error(
                        "Erreur résolution incident :",
                        resolveError
                    );
                }

            } catch (resolveError) {

                // Un problème de suivi d'incident ne doit
                // pas bloquer l'envoi des emails.
                console.error(
                    "Impossible de résoudre l'incident :",
                    resolveError
                );
            }


            // ==================================
            // 9. CRÉER OU RÉCUPÉRER LA FACTURE
            // ==================================

            let invoicePdf = null;

            try {

                const invoice = await createOrderInvoice(
                    data.order_id
                );

                console.log(
                    "Facture créée ou retrouvée :",
                    invoice.invoice_number
                );

                // Télécharger le PDF depuis Supabase
                invoicePdf = await getInvoicePdf(
                    data.order_id
                );

                console.log(
                    "PDF récupéré :",
                    invoicePdf.invoice_number
                );

            } catch (invoiceError) {

                console.error(
                    "Erreur génération ou récupération facture :",
                    invoiceError
                );
            }


            // ==================================
            // 10. ENVOYER LES EMAILS
            // ==================================

            const emailAttempts = [];

            // Email client avec facture PDF
            if (invoicePdf) {

                emailAttempts.push(
                    sendEmailOnce(
                        data.order_id,
                        "customer",
                        () => sendOrderEmail(
                            session,
                            invoicePdf
                        )
                    )
                );

            } else {

                console.error(
                    "Email client reporté : facture PDF indisponible",
                    data.order_id
                );
            }


            // Email administrateur indépendant du PDF
            emailAttempts.push(
                sendEmailOnce(
                    data.order_id,
                    "admin",
                    () => sendAdminOrderEmail(session)
                )
            );


            // ==================================
            // 11. CONTRÔLER LES ENVOIS
            // ==================================

            const emailResults =
                await Promise.allSettled(emailAttempts);

            for (const result of emailResults) {

                if (result.status === "rejected") {

                    console.error(
                        "Erreur traitement email :",
                        result.reason
                    );
                }
            }

        } catch (error) {

            // ==================================
            // 12. TRACER L'INCIDENT
            // ==================================

            console.error(
                "Erreur traitement webhook Stripe :",
                error
            );

            try {

                const { error: incidentError } =
                    await supabase.rpc(
                        "record_order_incident",
                        {
                            p_session_id: session.id,
                            p_error_message: String(
                                error.message || "Erreur inconnue"
                            )
                        }
                    );

                if (incidentError) {

                    console.error(
                        "Erreur enregistrement incident :",
                        incidentError
                    );
                }

            } catch (incidentError) {

                console.error(
                    "Impossible de tracer l'incident :",
                    incidentError
                );
            }

            // Stripe pourra retenter le webhook
            return res.status(500).json({
                message:
                    "Erreur lors du traitement de la commande"
            });
        }
    }

    return res.json({ received: true });
});

export default router;
