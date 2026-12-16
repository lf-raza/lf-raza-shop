import express from "express";

import { supabase } from "../utils/supabaseClient.js";

import { sendEmailOnce } from "../utils/orderEmailService.js";

import {
    sendPickupEmail,
    sendDeliveryEmail
} from "../utils/sendMail.js";

import { shippingMode } from "./adminShipping.js";


// ==========================================
// 1. COLONNES NÉCESSAIRES
// ==========================================

const fields = [
    "id",
    "status",
    "delivery_method",
    "fulfillment_mode",
    "customer_email",
    "customer_name",
    "shipped_at",
    "ready_for_pickup_at",
    "picked_up_at",
    "parcel_delivered_at",
    "delivered_at",
    "pickup_email_sent_at",
    "delivery_email_sent_at"
].join(",");


// ==========================================
// 2. CRÉATION DU ROUTEUR ADMIN
// ==========================================

export function createAdminOrdersRouter(requireAdmin) {

    const router = express.Router();

    for (const action of ["prepare", "ready", "deliver"]) {

        router.post(
            `/:orderId/${action}`,
            requireAdmin,
            async (req, res) => {

                const id = req.params.orderId;

                const conflict = () => res.status(409).json({
                    error: "Action impossible ou commande modifiée. Actualise la commande."
                });

                if (
                    !/^[1-9]\d{0,18}$/.test(id) ||
                    BigInt(id) > 9223372036854775807n
                ) {
                    return res.status(400).json({
                        error: "Identifiant invalide."
                    });
                }

                try {

                    // ==================================
                    // 3. RÉCUPÉRATION DE LA COMMANDE
                    // ==================================

                    const { data: o, error } = await supabase
                        .from("orders")
                        .select(fields)
                        .eq("id", id)
                        .maybeSingle();

                    if (error) throw error;

                    if (!o) {
                        return res.status(404).json({
                            error: "Commande introuvable."
                        });
                    }

                    if (
                        o.delivered_at ||
                        !["shipping", "pickup"].includes(
                            o.delivery_method
                        )
                    ) {
                        return conflict();
                    }

                    const now = new Date().toISOString();

                    let mode = o.fulfillment_mode;
                    let patch = {};
                    let mail = null;


                    // ==================================
                    // 4. MISE EN PRÉPARATION
                    // ==================================

                    if (action === "prepare") {

                        if (
                            o.status !== "paid" ||
                            o.shipped_at ||
                            o.ready_for_pickup_at ||
                            o.picked_up_at ||
                            o.parcel_delivered_at
                        ) {
                            return conflict();
                        }

                        mode = o.delivery_method === "pickup"
                            ? "pickup"
                            : await shippingMode(id);

                        if (!mode) {
                            return conflict();
                        }

                        patch = {
                            status: "preparing",
                            preparing_at: now,
                            fulfillment_mode: mode
                        };

                    } else {

                        const pickup =
                            mode === "pickup" ||
                            mode === "mixed";

                        const parcel =
                            mode === "shipping" ||
                            mode === "mixed";

                        if (
                            (!pickup && !parcel) ||
                            (parcel ? "shipping" : "pickup")
                                !== o.delivery_method
                        ) {
                            return conflict();
                        }


                        // ==================================
                        // 5. COMMANDE PRÊTE À RETIRER
                        // ==================================

                        if (action === "ready") {

                            if (
                                !pickup ||
                                o.ready_for_pickup_at ||
                                o.picked_up_at ||
                                o.pickup_email_sent_at ||
                                !["preparing", "shipped"]
                                    .includes(o.status)
                            ) {
                                return conflict();
                            }

                            patch = {
                                status: "ready_for_pickup",
                                ready_for_pickup_at: now
                            };

                            mail = "pickup";

                        } else {

                            // ==============================
                            // 6. CONFIRMATION DE REMISE
                            // ==============================

                            if (
                                !["shipped", "ready_for_pickup"]
                                    .includes(o.status)
                            ) {
                                return conflict();
                            }

                            const part = req.body?.part;

                            // Confirmation livraison colis

                            if (part === "parcel") {

                                if (
                                    !parcel ||
                                    !o.shipped_at ||
                                    o.parcel_delivered_at
                                ) {
                                    return conflict();
                                }

                                patch.parcel_delivered_at = now;

                            // Confirmation retrait physique

                            } else if (part === "pickup") {

                                if (
                                    !pickup ||
                                    !o.ready_for_pickup_at ||
                                    o.picked_up_at
                                ) {
                                    return conflict();
                                }

                                patch.picked_up_at = now;

                            } else {

                                return res.status(400).json({
                                    error: "Indique parcel ou pickup."
                                });
                            }


                            // ==============================
                            // 7. FINALISATION DE LA COMMANDE
                            // ==============================

                            const done = {
                                ...o,
                                ...patch
                            };

                            if (
                                (!parcel || done.parcel_delivered_at) &&
                                (!pickup || done.picked_up_at)
                            ) {

                                patch.status = "delivered";
                                patch.delivered_at = now;

                                mail = "delivery";

                            } else {

                                patch.status = done.picked_up_at
                                    ? (
                                        done.shipped_at
                                            ? "shipped"
                                            : "preparing"
                                    )
                                    : (
                                        done.ready_for_pickup_at
                                            ? "ready_for_pickup"
                                            : "preparing"
                                    );
                            }
                        }
                    }


                    // ==================================
                    // 8. MISE À JOUR SÉCURISÉE
                    // ==================================

                    let query = supabase
                        .from("orders")
                        .update(patch)
                        .eq("id", id)
                        .eq("status", o.status)
                        .eq("delivery_method", o.delivery_method)
                        .is("delivered_at", null);

                    for (const key of [
                        "fulfillment_mode",
                        "shipped_at",
                        "ready_for_pickup_at",
                        "parcel_delivered_at",
                        "picked_up_at"
                    ]) {

                        query = o[key] == null
                            ? query.is(key, null)
                            : query.eq(key, o[key]);
                    }

                    const {
                        data: saved,
                        error: writeError
                    } = await query
                        .select(fields)
                        .maybeSingle();

                    if (writeError) throw writeError;

                    if (!saved) {
                        return conflict();
                    }


                    // ==================================
                    // 9. ENVOI DU MAIL AUTOMATIQUE
                    // ==================================

                    let email = "none";

                    if (mail) {

                        email = "unconfirmed";

                        try {

                            const send = mail === "pickup"
                                ? sendPickupEmail
                                : sendDeliveryEmail;

                            const result = await sendEmailOnce(
                                id,
                                mail,
                                () => send(saved, mode)
                            );

                            if (result.status === "sent") {
                                email = "sent";
                            }

                        } catch (err) {

                            console.error(
                                "Email non confirmé",
                                id,
                                mail,
                                err?.code
                            );
                        }
                    }


                    // ==================================
                    // 10. RÉPONSE AU FRONTEND
                    // ==================================

                    return res.json({
                        id,
                        status: saved.status,
                        mode,
                        email,
                        picked_up_at: saved.picked_up_at,
                        parcel_delivered_at: saved.parcel_delivered_at,
                        delivered_at: saved.delivered_at
                    });

                } catch (err) {

                    console.error(
                        "Erreur commande",
                        id,
                        action,
                        err?.code
                    );

                    return res.status(500).json({
                        error: "Actualise la commande pour vérifier son état."
                    });
                }
            }
        );
    }

    return router;
}