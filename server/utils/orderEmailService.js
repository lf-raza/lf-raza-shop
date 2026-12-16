import { randomUUID } from "node:crypto";
import Stripe from "stripe";
import { supabase } from "./supabaseClient.js";
import {
    sendOrderEmail, sendAdminOrderEmail, sendShippingEmail,
    sendPickupEmail, sendDeliveryEmail
} from "./sendMail.js";
import { createOrderInvoice, getInvoicePdf } from "./invoiceService.js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Compatible avec les appels du webhook et des routes admin.
export async function sendEmailOnce(orderId, emailType, sendEmail) {
    const params = {
        p_order_id: orderId, p_email_type: emailType, p_token: randomUUID()
    };
    const { data: claimed, error } = await supabase.rpc("claim_order_email", params);
    if (error) throw error;
    if (!claimed) return { status: "skipped", emailType };

    let failure;
    try {
        await sendEmail(params.p_token);
    } catch (err) {
        // Si la réponse Brevo a été perdue, l'envoi peut avoir eu lieu.
        // On garde le jeton pour exclure cette ligne du CRON jusqu'au contrôle.
        if (["TimeoutError", "AbortError", "SyntaxError"].includes(err?.name)
            || err?.message === "fetch failed" || err?.message === "terminated") {
            console.error("Vérifier Brevo avant relance", orderId, emailType);
            throw new Error("Résultat Brevo incertain");
        }
        failure = err || new Error("Échec d'envoi");
    }

    const { data: done, error: dbError } = await supabase.rpc("complete_order_email", {
        ...params, p_success: !failure
    });
    if (dbError || !done) {
        console.error("Confirmation Supabase à vérifier", orderId, emailType);
        throw new Error("Confirmation email impossible");
    }
    if (failure) throw failure;
    return { status: "sent", emailType };
}

const paid = ["paid", "preparing", "shipped", "ready_for_pickup", "delivered"];
const active = ["shipped", "ready_for_pickup"];
const types = ["shipping", "pickup", "delivery", "customer", "admin"];
const fields = [
    "id", "status", "stripe_session_id", "customer_name", "customer_email",
    "delivery_method", "fulfillment_mode", "carrier", "tracking_number", "tracking_url",
    "shipped_at", "ready_for_pickup_at", "parcel_delivered_at", "picked_up_at", "delivered_at",
    ...types.map(type => type + "_email_sent_at")
].join(",");

// Filtrer AVANT la limite, pour éviter de saturer le lot avec les commandes
// déjà traitées, bloquées ou sans événement de livraison pertinent.
async function candidates(type) {
    const prefix = type + "_email_";
    let query = supabase.from("orders").select("id")
        .is(prefix + "sent_at", null)
        .is(prefix + "lock_token", null)
        .or(prefix + "attempts.is.null," + prefix + "attempts.lt.5");

    if (type === "shipping" || type === "pickup") {
        const parcel = type === "shipping";
        query = query.in("status", active).in("fulfillment_mode", [type, "mixed"])
            .is("delivered_at", null)
            .not(parcel ? "shipped_at" : "ready_for_pickup_at", "is", null)
            .is(parcel ? "parcel_delivered_at" : "picked_up_at", null);
    } else if (type === "delivery") {
        query = query.eq("status", "delivered").not("delivered_at", "is", null)
            .in("fulfillment_mode", ["shipping", "pickup", "mixed"]);
    } else {
        query = query.in("status", paid).not("stripe_session_id", "is", null);
    }

    const { data, error } = await query.order("created_at").order("id").limit(50);
    if (error) throw error;
    return data;
}

// Nouvelle lecture au moment de traiter la commande, y compris les deux
// étapes indépendantes d'une commande mixte.
function eligible(o, type) {
    if (!o || o[type + "_email_sent_at"]) return false;
    if (type === "customer" || type === "admin") {
        return paid.includes(o.status) && !!o.stripe_session_id;
    }
    const mode = o.fulfillment_mode;
    const parcel = mode === "shipping" || mode === "mixed";
    const pickup = mode === "pickup" || mode === "mixed";
    if ((!parcel && !pickup) || o.delivery_method !== (parcel ? "shipping" : "pickup")) {
        return false;
    }
    if (type === "delivery") {
        return o.status === "delivered" && !!o.delivered_at
            && (!parcel || !!o.parcel_delivered_at) && (!pickup || !!o.picked_up_at);
    }
    if (!active.includes(o.status) || o.delivered_at) return false;
    if (type === "shipping") return parcel && !!o.shipped_at && !o.parcel_delivered_at;
    return pickup && !!o.ready_for_pickup_at && !o.picked_up_at;
}

async function currentOrder(id, type, token = null) {
    const column = type + "_email_lock_token";
    const query = supabase.from("orders").select(fields).eq("id", id);
    const { data, error } = await (token ? query.eq(column, token) : query.is(column, null))
        .maybeSingle();
    if (error) throw error;
    return data;
}

const notifications = {
    shipping: sendShippingEmail, pickup: sendPickupEmail, delivery: sendDeliveryEmail
};

// ORDER_EMAIL_DRY_RUN=true simule uniquement le CRON, sans écriture,
// réservation, appel Stripe, création de facture ou envoi Brevo.
export async function retryOrderEmails() {
    const dryRun = process.env.ORDER_EMAIL_DRY_RUN === "true";
    const results = {
        dry_run: dryRun, orders_checked: 0, emails_sent: 0, emails_skipped: 0,
        errors: 0, candidates: Object.fromEntries(types.map(type => [type, 0]))
    };
    const jobs = new Map();
    const batches = await Promise.all(types.map(candidates));
    batches.forEach((rows, index) => {
        for (const { id } of rows) {
            if (!jobs.has(id)) jobs.set(id, []);
            jobs.get(id).push(types[index]);
        }
    });

    for (const [id, pending] of jobs) {
        results.orders_checked++;
        let sessionPromise;
        for (const type of pending) {
            try {
                const order = await currentOrder(id, type);
                if (!eligible(order, type)) {
                    results.emails_skipped++;
                    continue;
                }
                results.candidates[type]++;
                if (dryRun) continue;

                let send;
                if (notifications[type]) {
                    send = async (token) => {
                        const fresh = await currentOrder(id, type, token);
                        if (!eligible(fresh, type)) throw new Error("Statut modifié");
                        return notifications[type](fresh, fresh.fulfillment_mode);
                    };
                } else {
                    sessionPromise ??= stripe.checkout.sessions.retrieve(order.stripe_session_id);
                    const session = await sessionPromise;
                    if (session.payment_status !== "paid" || session.id !== order.stripe_session_id) {
                        results.emails_skipped++;
                        continue;
                    }
                    if (type === "customer") {
                        // La facture doit être disponible avant de consommer une tentative.
                        await createOrderInvoice(id);
                        const pdf = await getInvoicePdf(id);
                        send = () => sendOrderEmail(session, pdf);
                    } else {
                        send = () => sendAdminOrderEmail(session);
                    }
                }
                const result = await sendEmailOnce(id, type, send);
                if (result.status === "sent") results.emails_sent++;
                else results.emails_skipped++;
            } catch (err) {
                results.errors++;
                console.error("Relance à vérifier", id, type, err?.code || err?.name);
            }
        }
    }
    console.log("Bilan des relances", results);
    return results;
}
