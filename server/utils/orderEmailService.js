
import { randomUUID } from "node:crypto";
import Stripe from "stripe";

import { supabase } from "./supabaseClient.js";

import {
    sendOrderEmail,
    sendAdminOrderEmail
} from "./sendMail.js";

import {
    createOrderInvoice,
    getInvoicePdf
} from "./invoiceService.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);


// ==========================================
// 1. ENVOI EMAIL AVEC VERROUILLAGE
// ==========================================

export const sendEmailOnce = async (
    orderId,
    emailType,
    sendEmail
) => {

    // 1. Générer un token unique
    const token = randomUUID();

    // 2. Réserver l'envoi dans Supabase
    const { data: claimed, error: claimError } =
        await supabase.rpc(
            "claim_order_email",
            {
                p_order_id: orderId,
                p_email_type: emailType,
                p_token: token
            }
        );

    if (claimError) {
        throw claimError;
    }

    // 3. Email déjà envoyé ou réservé
    if (!claimed) {

        console.log(
            `Email ${emailType} déjà envoyé, réservé ou bloqué`
        );

        return {
            status: "skipped",
            emailType
        };
    }


    // 4. Envoyer l'email
    let success = false;
    let sendError = null;

    try {

        await sendEmail();

        success = true;

        console.log(
            `Email ${emailType} accepté par Gmail`
        );

    } catch (error) {

        sendError = error;

        console.error(
            `Erreur envoi email ${emailType} :`,
            error
        );
    }


    // 5. Confirmer le résultat dans Supabase
    const { data: completed, error: completeError } =
        await supabase.rpc(
            "complete_order_email",
            {
                p_order_id: orderId,
                p_email_type: emailType,
                p_token: token,
                p_success: success
            }
        );

    if (completeError) {
        throw completeError;
    }

    if (!completed) {
        throw new Error(
            `Confirmation email ${emailType} impossible`
        );
    }


    // 6. Remonter une éventuelle erreur
    if (!success) {

        throw sendError || new Error(
            `Échec d'envoi email ${emailType}`
        );
    }

    return {
        status: "sent",
        emailType
    };
};


// ==========================================
// 2. RELANCER LES EMAILS MANQUANTS
// ==========================================

export const retryOrderEmails = async () => {

    // 1. Rechercher les commandes concernées
    const { data: orders, error } = await supabase
        .from("orders")
        .select(`
            id,
            stripe_session_id,
            customer_email_sent_at,
            admin_email_sent_at
        `)
        .eq("status", "paid")
        .or(
            "customer_email_sent_at.is.null,admin_email_sent_at.is.null"
        )
        .order("created_at", { ascending: true })
        .limit(50);

    if (error) {
        throw error;
    }

    const results = {
        orders_checked: orders.length,
        emails_sent: 0,
        emails_skipped: 0,
        errors: 0
    };


    // 2. Parcourir les commandes
    for (const order of orders) {

        try {

            // 3. Récupérer la session Stripe
            const session =
                await stripe.checkout.sessions.retrieve(
                    order.stripe_session_id
                );

            if (session.payment_status !== "paid") {
                continue;
            }

            const attempts = [];


            // ==================================
            // 4. RELANCER L'EMAIL CLIENT
            // ==================================

            if (!order.customer_email_sent_at) {

                try {

                    // Créer ou retrouver la facture
                    // AVANT de compter une tentative email
                    await createOrderInvoice(order.id);

                    // Récupérer le PDF depuis Storage
                    const invoicePdf =
                        await getInvoicePdf(order.id);

                    // Réserver et envoyer l'email
                    attempts.push(
                        sendEmailOnce(
                            order.id,
                            "customer",
                            () => sendOrderEmail(
                                session,
                                invoicePdf
                            )
                        )
                    );

                } catch (invoiceError) {

                    results.errors++;

                    console.error(
                        `Erreur facture commande ${order.id} :`,
                        invoiceError
                    );
                }
            }


            // ==================================
            // 5. RELANCER L'EMAIL ADMIN
            // ==================================

            if (!order.admin_email_sent_at) {

                attempts.push(
                    sendEmailOnce(
                        order.id,
                        "admin",
                        () => sendAdminOrderEmail(session)
                    )
                );
            }


            // ==================================
            // 6. TRAITER LES ENVOIS
            // ==================================

            const emailResults =
                await Promise.allSettled(attempts);

            for (const result of emailResults) {

                if (result.status === "fulfilled") {

                    if (result.value.status === "sent") {
                        results.emails_sent++;
                    }

                    if (result.value.status === "skipped") {
                        results.emails_skipped++;
                    }

                } else {

                    results.errors++;

                    console.error(
                        `Erreur relance commande ${order.id} :`,
                        result.reason
                    );
                }
            }

        } catch (error) {

            results.errors++;

            console.error(
                `Erreur commande ${order.id} :`,
                error
            );
        }
    }

    console.log(
        "Relance emails terminée :",
        results
    );

    return results;
};
