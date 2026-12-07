
import express from "express";
import { supabase } from "../utils/supabaseClient.js";
import { sendRetractationEmail } from "../utils/sendMail.js";

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { orderId, name, email, products } = req.body;

    // Vérification des informations
    if (
      typeof orderId !== "string" ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof products !== "string" ||
      !orderId.trim() ||
      !name.trim() ||
      !email.trim() ||
      !products.trim() ||
      orderId.length > 100 ||
      name.length > 150 ||
      email.length > 254 ||
      products.length > 1000 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({
        message: "Veuillez renseigner correctement tous les champs.",
      });
    }

    // Enregistrement de la demande dans Supabase
    const { data, error } = await supabase
      .from("retractations")
      .insert({
        order_reference: orderId.trim(),
        customer_name: name.trim(),
        customer_email: email.trim(),
        products: products.trim(),
        status: "pending",
      })
      .select("id, created_at")
      .single();

    if (error) {
      console.error("Erreur Supabase rétractation :", error);

      return res.status(500).json({
        message: "Impossible d'enregistrer la demande.",
      });
    }

    // Envoi de l'accusé de réception
    let emailSent = false;

    try {
      await sendRetractationEmail({
        id: data.id,
        created_at: data.created_at,
        order_reference: orderId.trim(),
        customer_name: name.trim(),
        customer_email: email.trim(),
        products: products.trim(),
      });

      emailSent = true;

    } catch (emailError) {
      console.error(
        "Erreur lors de l'envoi des emails de rétractation :",
        emailError
      );
    }

    // Réponse au frontend
    return res.status(201).json({
      message: "Demande de rétractation enregistrée.",
      requestId: data.id,
      receivedAt: data.created_at,
      emailSent,
    });

  } catch (error) {
    console.error("Erreur rétractation :", error);

    return res.status(500).json({
      message: "Une erreur est survenue.",
    });
  }
});

export default router;
