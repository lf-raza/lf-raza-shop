import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import stripeRoute from "./Routes/stripeRoute.js";
import webhookRoute from "./Routes/webhookRoute.js";
import contactFormRoute from "./Routes/contactFormRoute.js";
import welcomeEmailsCron from "./Routes/welcomeEmailsCron.js";
import sendReviewRoute from "./Routes/sendReviewRoute.js";
import reviewRoute from "./Routes/reviewRoute.js";
import promoRoute from "./Routes/promoRoute.js";
import retractationRoute from "./Routes/retractationRoute.js";
import retryOrderEmailsRouter from "./Routes/retryOrderEmails.js";
import accountDeleteRequest from "./Routes/accountDeleteRequest.js";
import accountDeletionCron from "./Routes/accountDeletionCron.js";
import invoiceRoute from "./Routes/invoiceRoute.js";
import { requireAdmin } from "./middleware/requireAdmin.js";
import { createAdminShippingRouter } from "./Routes/adminShipping.js";
import { createAdminOrdersRouter } from "./Routes/adminOrders.js";
import { metaFeed } from "./Routes/metaFeed.js";




dotenv.config({ path: "./.env" });

const app = express();

const allowedOrigins = [
    "http://localhost:5173",
    "https://lnf-raza.fr",
    "https://www.lnf-raza.fr",
];

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("Origine CORS non autorisée"));
    }
}));

app.use("/api/stripe/webhook", express.raw({ type: "application/json" }), webhookRoute);

app.use(express.json());

// Flux catalogue Facebook et Instagram
app.get("/api/meta-feed", metaFeed);

app.use("/api/stripe", stripeRoute);

app.use("/invoices", invoiceRoute);

app.use("/api/contactForm", contactFormRoute);

app.use("/api/cron/welcome-emails", welcomeEmailsCron);

app.use("/api/sendReview", sendReviewRoute);
app.use("/api/reviewRoute", reviewRoute);

app.use("/api/promo", promoRoute);

app.use("/api/retractation", retractationRoute);

app.use("/api/cron/retry-order-emails", retryOrderEmailsRouter);

app.use("/api/account/delete-request", accountDeleteRequest);

app.use("/api/cron/account-deletion", accountDeletionCron);

app.use(
    "/api/admin/orders",
    createAdminShippingRouter(requireAdmin)
);

app.use(
    "/api/admin/orders",
    createAdminOrdersRouter(requireAdmin)
);


const PORT = process.env.PORT || 4242;

if (!process.env.VERCEL) {
    app.listen(PORT, () => {
        console.log(`Serveur Express lancé sur http://localhost:${PORT}`);
    });
}

export default app;
