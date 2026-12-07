
import "dotenv/config";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const eventId = process.argv[2];
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

if (!eventId?.startsWith("evt_")) {
    throw new Error("Identifiant evt_ manquant");
}

if (!webhookSecret) {
    throw new Error("STRIPE_WEBHOOK_SECRET manquant");
}

// Récupérer l'événement Stripe existant
const event = await stripe.events.retrieve(eventId);

if (event.type !== "checkout.session.completed") {
    throw new Error("Type d'événement incorrect");
}

if (event.data.object.payment_status !== "paid") {
    throw new Error("Paiement non confirmé");
}

const payload = JSON.stringify(event);

// Rejouer exactement le même événement deux fois
for (let i = 1; i <= 2; i++) {

    const signature =
        stripe.webhooks.generateTestHeaderString({
            payload,
            secret: webhookSecret
        });

    const response = await fetch(
        "http://127.0.0.1:4242/api/stripe/webhook",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "stripe-signature": signature
            },
            body: payload
        }
    );

    console.log(
        `Envoi ${i} : HTTP ${response.status}`
    );

    console.log(await response.text());
}
