
import PDFDocument from "pdfkit";

// ==========================================
// FORMATAGE
// ==========================================

const euro = (value) =>
    new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR"
    }).format(Number(value));

const dateFR = (value) =>
    new Date(value).toLocaleDateString("fr-FR", {
        timeZone: "Europe/Paris"
    });

// ==========================================
// GENERATION FACTURE PDF
// ==========================================

export const generateInvoice = (invoice) => {

    return new Promise((resolve, reject) => {

        try {

            if (
                !invoice.invoice_number ||
                !invoice.issued_at ||
                !invoice.seller?.name ||
                !invoice.seller?.address ||
                !invoice.seller?.siret ||
                !invoice.customer?.name ||
                !invoice.customer?.address ||
                !Array.isArray(invoice.items) ||
                invoice.items.length === 0 ||
                !Number.isFinite(Number(invoice.total))
            ) {
                throw new Error(
                    "Informations de facturation incomplètes"
                );
            }

            const doc = new PDFDocument({
                size: "A4",
                margin: 45,
                bufferPages: true
            });

            const chunks = [];

            doc.on("data", chunk => chunks.push(chunk));
            doc.on("error", reject);

            doc.on("end", () => {
                resolve(Buffer.concat(chunks));
            });

            const brown = "#74402D";
            const light = "#F3E7D8";
            const dark = "#38261F";

            const left = 45;
            const right = 550;

            // ==================================
            // EN-TETE
            // ==================================

            doc.rect(0, 0, 595, 110)
                .fill(brown);

            doc.fillColor("#FFFFFF")
                .font("Helvetica-Bold")
                .fontSize(27)
                .text("L&F RAZA", left, 35);

            doc.font("Helvetica")
                .fontSize(11)
                .text(
                    "Vanille Bourbon - Saveurs de Madagascar",
                    left,
                    75
                );

            doc.fillColor(dark)
                .font("Helvetica-Bold")
                .fontSize(22)
                .text("FACTURE", left, 140);

            doc.font("Helvetica")
                .fontSize(10)
                .text(
                    `N° ${invoice.invoice_number}`,
                    left,
                    173
                )
                .text(
                    `Date : ${dateFR(invoice.issued_at)}`,
                    left,
                    190
                );

            // ==================================
            // VENDEUR
            // ==================================

            doc.font("Helvetica-Bold")
                .fontSize(11)
                .text("ÉMETTEUR", left, 230);

            doc.font("Helvetica")
                .fontSize(10)
                .text(invoice.seller.name, left, 250)
                .text(invoice.seller.address)
                .text(`SIRET : ${invoice.seller.siret}`);

            // ==================================
            // CLIENT
            // ==================================

            doc.font("Helvetica-Bold")
                .fontSize(11)
                .text("FACTURÉ À", 320, 230);

            doc.font("Helvetica")
                .fontSize(10)
                .text(
                    invoice.customer.name,
                    320,
                    250,
                    { width: 230 }
                )
                .text(
                    invoice.customer.address,
                    { width: 230 }
                );

            // ==================================
            // TABLEAU DES PRODUITS
            // ==================================

            let y = Math.max(355, doc.y + 25);

            const header = () => {

                doc.rect(left, y, 505, 28)
                    .fill(brown);

                doc.fillColor("#FFFFFF")
                    .font("Helvetica-Bold")
                    .fontSize(10);

                doc.text("Produit", 55, y + 8);
                doc.text("Qté", 325, y + 8);
                doc.text("Prix unit.", 375, y + 8);
                doc.text("Total", 475, y + 8);

                y += 35;
            };

            header();

            for (const item of invoice.items) {

                if (y > 690) {
                    doc.addPage();
                    y = 55;
                    header();
                }

                doc.fillColor(dark)
                    .font("Helvetica")
                    .fontSize(10);

                const productName = String(item.name);

                const rowHeight = Math.max(
                    29,
                    doc.heightOfString(productName, {
                        width: 260
                    }) + 12
                );

                if (y + rowHeight > 715) {
                    doc.addPage();
                    y = 55;
                    header();
                }

                doc.text(productName, 55, y, {
                    width: 260
                });

                doc.text(String(item.quantity), 325, y);
                doc.text(euro(item.unit_price), 375, y);
                doc.text(euro(item.total_price), 475, y, {
                    width: 75,
                    align: "right"
                });

                y += rowHeight;

                doc.moveTo(left, y - 5)
                    .lineTo(right, y - 5)
                    .strokeColor("#E6D6C5")
                    .stroke();
            }

            // ==================================
            // TOTAL
            // ==================================

            if (y > 625) {
                doc.addPage();
                y = 55;
            }

            y += 20;

            doc.fillColor(dark)
                .font("Helvetica")
                .fontSize(10);

            doc.text("Sous-total :", 350, y);
            doc.text(euro(invoice.subtotal), 465, y, {
                width: 85,
                align: "right"
            });

            y += 22;

            doc.text("Réduction :", 350, y);
            doc.text(
                invoice.discount > 0
                    ? `-${euro(invoice.discount)}`
                    : euro(0),
                465,
                y,
                {
                    width: 85,
                    align: "right"
                }
            );

            y += 22;

            doc.text("Livraison :", 350, y);
            doc.text(euro(invoice.delivery_price), 465, y, {
                width: 85,
                align: "right"
            });

            y += 32;

            doc.rect(340, y - 10, 210, 38)
                .fill(light);

            doc.fillColor(brown)
                .font("Helvetica-Bold")
                .fontSize(13)
                .text("TOTAL PAYÉ", 350, y);

            doc.text(euro(invoice.total), 450, y, {
                width: 90,
                align: "right"
            });

            y += 55;

            // ==================================
            // MENTIONS
            // ==================================

            doc.fillColor(dark)
                .font("Helvetica")
                .fontSize(9)
                .text("Facture acquittée - Paiement en ligne", left, y);

            y += 22;

            doc.text(
                "TVA non applicable, art. L. 223 et s. du code " +
                "des impositions sur les biens et services (CIBS).",
                left,
                y,
                { width: 505 }
            );

            // ==================================
            // NUMERO SUR CHAQUE PAGE
            // ==================================

            const pages = doc.bufferedPageRange();

            for (let i = 0; i < pages.count; i++) {

                doc.switchToPage(i);

                doc.fillColor("#795341")
                    .font("Helvetica")
                    .fontSize(8)
                    .text(
                        `${invoice.invoice_number} - Page ${i + 1}/${pages.count}`,
                        left,
                        795,
                        {
                            width: 505,
                            align: "center",
                            lineBreak: false
                        }
                    );
            }

            doc.end();

        } catch (error) {

            reject(error);
        }
    });
};
