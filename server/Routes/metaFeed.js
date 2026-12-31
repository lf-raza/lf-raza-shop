import { supabase } from "../utils/supabaseClient.js";
import { buildMetaCsv } from "./metaFeedCsv.js";

export async function metaFeed(req, res) {

    // Toujours récupérer les données actualisées
    res.setHeader("Cache-Control", "no-store");

    try {

        // Récupérer uniquement les produits activés pour Meta
        const { data: products, count, error } = await supabase
            .from("products")
            .select(`
                id,
                name,
                quantityDescription,
                description,
                seo_description,
                image_url,
                price,
                stock
            `, {
                count: "exact"
            })
            .eq("meta_enabled", true)
            .order("id", { ascending: true });

        if (error) {
            throw error;
        }

        // Vérifier que le catalogue est complet
        if (!products?.length || products.length !== count) {
            throw new Error(
                "Catalogue vide ou incomplet"
            );
        }

        // Récupérer automatiquement les identifiants
        const ids = products.map(
            product => product.id
        );

        // Générer le fichier CSV
        const csv = buildMetaCsv(products, ids);

        // Définir le format de la réponse
        res.setHeader(
            "Content-Type",
            "text/csv; charset=utf-8"
        );

        res.setHeader(
            "Content-Disposition",
            'inline; filename="lf-raza-meta.csv"'
        );

        return res.status(200).send(csv);

    } catch (error) {

        console.error(
            "Erreur génération catalogue Meta :",
            error.message
        );

        return res.status(503).type("text/plain").send(
            "Catalogue temporairement indisponible."
        );
    }
}