
import { supabase } from "../lib/supabaseClient";

export const downloadInvoice = async (orderId) => {

    // 1. Récupérer la session utilisateur
    const { data, error: sessionError } =
        await supabase.auth.getSession();

    if (sessionError || !data.session?.access_token) {
        throw new Error("Vous devez être connecté");
    }

    const token = data.session.access_token;

    // 2. Appeler la route backend sécurisée
    const response = await fetch(
        `${import.meta.env.VITE_API_URL}/invoices/${orderId}/download`,
        {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    if (!response.ok) {
        throw new Error("Impossible de télécharger la facture");
    }

    // 3. Récupérer le PDF
    const blob = await response.blob();

    // 4. Déclencher le téléchargement
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `facture-commande-${orderId}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
};
