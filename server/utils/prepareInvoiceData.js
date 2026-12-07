
import { supabase } from "./supabaseClient.js";

// ==========================================
// PRÉPARER LES DONNÉES DE FACTURATION
// ==========================================

export const prepareInvoiceData = async (invoiceId) => {

    // 1. Récupérer la facture
    const { data: invoice, error: invoiceError } =
        await supabase
            .from("invoices")
            .select("*")
            .eq("id", invoiceId)
            .single();

    if (invoiceError) throw invoiceError;

    // Si les données ont déjà été figées,
    // ne pas les reconstruire
    if (invoice.invoice_data) {
        return invoice.invoice_data;
    }

    // 2. Récupérer la commande
    const { data: order, error: orderError } =
        await supabase
            .from("orders")
            .select("*")
            .eq("id", invoice.order_id)
            .single();

    if (orderError) throw orderError;

    if (!order.stripe_session_id ||
        !order.stripe_payment_id ||
        !["paid", "processing", "shipped", "delivered"]
            .includes(order.status)) {
        throw new Error("Commande non éligible à la facture");
    }

    // 3. Récupérer l'adresse de facturation
    const { data: address, error: addressError } =
        await supabase
            .from("addresses")
            .select("*")
            .eq("order_id", order.id)
            .limit(1)
            .maybeSingle();

    if (addressError) throw addressError;

    if (!address?.address_line1 ||
        !address?.postal_code ||
        !address?.city) {
        throw new Error("Adresse de facturation incomplète");
    }

    // 4. Récupérer les produits commandés
    const { data: orderItems, error: itemsError } =
        await supabase
            .from("order_items")
            .select(`
                id,
                product_id,
                quantity,
                unit_price,
                total_price,
                products (
                    name
                )
            `)
            .eq("order_id", order.id)
            .order("id", { ascending: true });

    if (itemsError) throw itemsError;

    if (!orderItems?.length) {
        throw new Error("Aucun produit dans la commande");
    }

    // 5. Construire le tableau des articles
    const items = orderItems.map((item) => {

        if (!item.products?.name ||
            !Number.isInteger(Number(item.quantity)) ||
            Number(item.quantity) <= 0 ||
            !Number.isFinite(Number(item.unit_price)) ||
            !Number.isFinite(Number(item.total_price))) {
            throw new Error(
                `Article de commande invalide : ${item.id}`
            );
        }

        return {
            name: item.products.name,
            quantity: Number(item.quantity),
            unit_price: Number(item.unit_price),
            total_price: Number(item.total_price)
        };
    });

    // 6. Construire l'adresse du client
    const customerAddress = [
        address.address_line1,
        address.address_line2,
        `${address.postal_code} ${address.city}`,
        address.country
    ]
        .filter(Boolean)
        .join("\n");

    // 7. Vérifier les informations du vendeur
    const seller = {
        name: process.env.SELLER_LEGAL_NAME,
        address: process.env.SELLER_ADDRESS,
        siret: process.env.SELLER_SIRET
    };

    if (!seller.name || !seller.address || !seller.siret) {
        throw new Error(
            "Coordonnées légales du vendeur manquantes"
        );
    }

    // 8. Vérifier les montants
    const amounts = [
        order.subtotal_amount,
        order.discount_amount,
        order.delivery_price,
        order.total_amount
    ].map(Number);

    if (amounts.some(value => !Number.isFinite(value))) {
        throw new Error("Montants de commande invalides");
    }

    // 9. Construire l'objet invoice
    const invoiceData = {
        invoice_number: invoice.invoice_number,
        issued_at: invoice.issued_at,

        order_id: order.id,

        seller,

        customer: {
            name: order.customer_name,
            address: customerAddress,
            email: order.customer_email
        },

        items,

        subtotal: amounts[0],
        discount: amounts[1],
        delivery_price: amounts[2],
        total: amounts[3],

        stripe_session_id: order.stripe_session_id
    };

    if (!invoiceData.invoice_number ||
        !invoiceData.issued_at ||
        !invoiceData.customer.name) {
        throw new Error("Données de facture incomplètes");
    }

    // 10. Sauvegarder les données figées
    // Seulement si elles n'ont pas encore été enregistrées
    const { data: saved, error: saveError } =
        await supabase
            .from("invoices")
            .update({
                invoice_data: invoiceData,
                updated_at: new Date().toISOString()
            })
            .eq("id", invoiceId)
            .is("invoice_data", null)
            .select("invoice_data")
            .maybeSingle();

    if (saveError) throw saveError;

    if (saved) {
        return saved.invoice_data;
    }

    // Un autre traitement a éventuellement
    // enregistré les données entre-temps
    const { data: existing, error: existingError } =
        await supabase
            .from("invoices")
            .select("invoice_data")
            .eq("id", invoiceId)
            .single();

    if (existingError) throw existingError;

    if (!existing.invoice_data) {
        throw new Error(
            "Impossible d'enregistrer les données de facture"
        );
    }

    return existing.invoice_data;
};
