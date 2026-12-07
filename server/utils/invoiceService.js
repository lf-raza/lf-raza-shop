
import { supabase } from "./supabaseClient.js";
import { prepareInvoiceData } from "./prepareInvoiceData.js";
import { generateInvoice } from "./generateInvoice.js";

const BUCKET = "invoices";

// ==========================================
// VÉRIFIER QU'UN PDF EXISTE ET EST LISIBLE
// ==========================================

const checkStoredPdf = async (pdfPath) => {

    const { data, error } = await supabase.storage
        .from(BUCKET)
        .download(pdfPath);

    if (error) {

        // Le fichier n'existe pas
        if (
            Number(error.statusCode ?? error.status) === 404 ||
            error.code === "NoSuchKey" ||
            error.code === "not_found"
        ) {
            return false;
        }

        // Autre erreur : ne pas la masquer
        throw error;
    }

    const buffer = Buffer.from(await data.arrayBuffer());

    if (
        buffer.length < 5 ||
        buffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
        throw new Error(
            `Fichier PDF invalide : ${pdfPath}`
        );
    }

    return true;
};


// ==========================================
// CRÉER OU RETROUVER UNE FACTURE
// ==========================================

export const createOrderInvoice = async (orderId) => {

    // 1. Créer ou retrouver le numéro
    const { data, error } = await supabase.rpc(
        "create_invoice_number",
        {
            p_order_id: orderId
        }
    );

    if (error) throw error;

    const invoiceId = data.invoice_id;
    const invoiceNumber = data.invoice_number;

    if (!invoiceId || !invoiceNumber) {
        throw new Error("Numéro de facture manquant");
    }

    // 2. Rechercher l'état actuel
    const { data: existing, error: existingError } =
        await supabase
            .from("invoices")
            .select("status, pdf_path")
            .eq("id", invoiceId)
            .single();

    if (existingError) throw existingError;

    const pdfPath = `${invoiceNumber}.pdf`;

    // 3. Facture déjà générée
    if (existing.status === "generated") {

        if (!existing.pdf_path) {
            throw new Error(
                "Facture générée sans chemin PDF"
            );
        }

        const exists = await checkStoredPdf(
            existing.pdf_path
        );

        if (!exists) {
            throw new Error(
                "Facture enregistrée mais PDF introuvable"
            );
        }

        return {
            invoice_id: invoiceId,
            invoice_number: invoiceNumber,
            pdf_path: existing.pdf_path,
            created: false
        };
    }

    // 4. Vérifier si le PDF est déjà dans Storage
    let pdfExists = await checkStoredPdf(pdfPath);

    if (!pdfExists) {

        // 5. Préparer les données figées
        const invoiceData =
            await prepareInvoiceData(invoiceId);

        // 6. Générer le PDF
        const pdfBuffer =
            await generateInvoice(invoiceData);

        // 7. Enregistrer sans écrasement
        const { error: uploadError } =
            await supabase.storage
                .from(BUCKET)
                .upload(pdfPath, pdfBuffer, {
                    contentType: "application/pdf",
                    upsert: false
                });

        if (uploadError) {

            // Un autre webhook a peut-être
            // enregistré le PDF entre-temps.
            const alreadyStored =
                await checkStoredPdf(pdfPath);

            if (!alreadyStored) {
                throw uploadError;
            }

            console.log(
                "PDF déjà présent :",
                pdfPath
            );
        }
    }

    // 8. Finaliser l'enregistrement SQL
    const { data: updated, error: updateError } =
        await supabase
            .from("invoices")
            .update({
                pdf_path: pdfPath,
                status: "generated",
                updated_at: new Date().toISOString()
            })
            .eq("id", invoiceId)
            .neq("status", "generated")
            .select("id")
            .maybeSingle();

    if (updateError) throw updateError;

    // 9. Retourner le résultat
    return {
        invoice_id: invoiceId,
        invoice_number: invoiceNumber,
        pdf_path: pdfPath,
        created: Boolean(updated)
    };
};


// ==========================================
// RÉCUPÉRER LE PDF D'UNE FACTURE
// ==========================================

export const getInvoicePdf = async (orderId) => {

    // 1. Retrouver la facture liée à la commande
    const { data: invoice, error: invoiceError } =
        await supabase
            .from("invoices")
            .select("invoice_number, pdf_path, status")
            .eq("order_id", orderId)
            .single();

    if (invoiceError) {
        throw invoiceError;
    }

    // 2. Vérifier que la facture est disponible
    if (
        invoice.status !== "generated" ||
        !invoice.pdf_path
    ) {
        throw new Error("Facture PDF non disponible");
    }

    // 3. Télécharger le PDF depuis Supabase Storage
    const { data: pdf, error: downloadError } =
        await supabase.storage
            .from("invoices")
            .download(invoice.pdf_path);

    if (downloadError) {
        throw downloadError;
    }

    // 4. Convertir le PDF en Buffer Node.js
    const pdfBuffer = Buffer.from(
        await pdf.arrayBuffer()
    );

    // 5. Vérifier la signature du fichier
    if (
        pdfBuffer.length < 5 ||
        pdfBuffer.subarray(0, 5).toString() !== "%PDF-"
    ) {
        throw new Error("PDF de facture invalide");
    }

    // 6. Renvoyer le numéro et le document
    return {
        invoice_number: invoice.invoice_number,
        pdfBuffer
    };
};

