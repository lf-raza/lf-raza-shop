import express from "express";
import { supabase } from "../utils/supabaseClient.js";
import { sendEmailOnce } from "../utils/orderEmailService.js";
import { sendShippingEmail } from "../utils/sendMail.js";
import { generateTrackingUrl } from "../utils/trackingService.js";

const fields = "id,status,delivery_method,fulfillment_mode,customer_email,customer_name,carrier,tracking_number,tracking_url,shipped_at,delivered_at,shipping_email_sent_at";

// ==========================================
// DÉTERMINER LE MODE D'EXPÉDITION
// ==========================================

export async function shippingMode(id) {

    // 1. Récupérer les catégories des produits commandés
    const { data: items, error } = await supabase
        .from("order_items")
        .select("products(product_category_id)")
        .eq("order_id", id);

    if (error) throw error;

    if (!items?.length) return null;

    // 2. Extraire les identifiants des catégories
    const ids = items.map(
        item => item.products?.product_category_id
    );

    if (ids.some(value => value == null)) {
        return null;
    }

    // 3. Supprimer les doublons
    const categoryIds = [...new Set(ids.map(String))];

    // 4. Récupérer les slugs des catégories
    const {
        data: categories,
        error: categoryError
    } = await supabase
        .from("product_category")
        .select("id, slug")
        .in("id", categoryIds);

    if (categoryError) throw categoryError;

    // 5. Associer chaque catégorie à son slug
    const byId = new Map(
        categories.map(c => [String(c.id), c.slug])
    );

    const slugs = categoryIds.map(
        key => byId.get(key)
    );

    // 6. Vérifier les catégories autorisées
    const allowed = [
        "vanille",
        "artisanat",
        "traiteur"
    ];

    if (slugs.some(slug => !allowed.includes(slug))) {
        return null;
    }

    // 7. Refuser l'expédition du traiteur seul
    if (slugs.every(slug => slug === "traiteur")) {
        return null;
    }

    // 8. Identifier les commandes mixtes
    return slugs.includes("traiteur")
        ? "mixed"
        : "shipping";
}

// Le middleware fourni doit authentifier le jeton et vérifier le rôle admin.
// Monter sous /api/admin/orders après express.json().
export function createAdminShippingRouter(requireAdmin) {
  if (typeof requireAdmin !== "function") throw new Error("Contrôle admin obligatoire");
  const router = express.Router();
  router.post("/:orderId/ship", requireAdmin, async (req, res) => {
    const { orderId } = req.params;
    const { carrier, trackingNumber } = req.body ?? {};
    if (!/^[1-9]\d{0,18}$/.test(orderId) || BigInt(orderId) > 9223372036854775807n ||
        !["colissimo", "mondial_relay"].includes(carrier) ||
        typeof trackingNumber !== "string" || trackingNumber.length > 80) {
      return res.status(400).json({ error: "Commande, transporteur ou suivi invalide." });
    }
    const number = trackingNumber.replace(/\s+/g, "").toUpperCase();
    if (!/^[A-Z0-9]{1,40}$/.test(number)) {
      return res.status(400).json({ error: "Numéro de suivi invalide." });
    }
    let url;
    try {
      url = generateTrackingUrl(carrier, number);
    } catch {
      return res.status(400).json({ error: "Vérifie le numéro pour ce transporteur." });
    }

    try {
      const { data: order, error } = await supabase.from("orders")
        .select(fields).eq("id", orderId).maybeSingle();
      if (error) throw error;
      if (!order) return res.status(404).json({ error: "Commande introuvable." });
      if (order.delivery_method !== "shipping" || order.delivered_at) {
        return res.status(409).json({ error: "Cette commande ne peut pas être expédiée." });
      }
      const label = carrier === "colissimo" ? "Colissimo" : "Mondial Relay";
      if (order.shipped_at) {
        if (order.tracking_number !== number || order.carrier !== label) {
          return res.status(409).json({ error: "Expédition déjà enregistrée avec un autre suivi." });
        }
        return res.json({ shipped: true, alreadyShipped: true,
          email: order.shipping_email_sent_at ? "sent" : "unconfirmed" });
      }
      if (!["preparing","ready_for_pickup"].includes(order.status) ||
          order.shipping_email_sent_at || !order.customer_email?.trim()) {
        return res.status(409).json({ error: "Vérifie le statut et les coordonnées de la commande." });
      }

      const mode = order.fulfillment_mode;

      if (
        !["shipping", "mixed"].includes(mode) ||
        (
            order.status === "ready_for_pickup" &&
            mode !== "mixed"
        )
      ) {
        return res.status(409).json({
            error: "Articles non expédiables ou mode à vérifier."
        });
      }

      const hosts = (process.env.TRACKING_ALLOWED_HOSTS || "").toLowerCase()
        .split(",").map(host => host.trim());
      const target = new URL(url);
      if (target.protocol !== "https:" || !hosts.includes(target.hostname)) {
        return res.status(503).json({ error: "Vérifie TRACKING_ALLOWED_HOSTS sur le serveur." });
      }

      // Mise à jour conditionnelle : si deux requêtes arrivent ensemble, une seule gagne.
      const { data: saved, error: writeError } = await supabase.from("orders")
        .update({ status: "shipped", shipped_at: new Date().toISOString(),
          carrier: label, tracking_number: number, tracking_url: url })
        .eq("id", orderId)
        .eq("status", order.status)
        .eq("delivery_method", "shipping")
        .eq("fulfillment_mode", mode)
        .is("shipped_at", null).is("delivered_at", null).is("shipping_email_sent_at", null)
        .select(fields).maybeSingle();
      if (writeError) throw writeError;
      if (!saved) return res.status(409).json({ error: "Commande modifiée. Actualise la page." });

      // Un échec du mail ne doit jamais provoquer une deuxième expédition.
      try {
        const result = await sendEmailOnce(orderId, "shipping",
          () => sendShippingEmail(saved, mode));
        if (result.status === "sent") return res.json({ shipped: true, email: "sent" });
      } catch (err) {
        console.error("Email expédition non confirmé", orderId, err?.code || "MAIL");
      }
      return res.json({ shipped: true, email: "unconfirmed",
        message: "Expédition enregistrée. Vérifie l’envoi dans Brevo avant toute relance." });
    } catch (err) {
      console.error("Erreur expédition", orderId, err?.code || "DB");
      return res.status(500).json({ error: "Actualise la commande pour vérifier son état." });
    }
  });
  return router;
}
