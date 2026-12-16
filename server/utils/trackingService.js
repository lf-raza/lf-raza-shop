// ==========================================
// GÉNÉRATION DU LIEN DE SUIVI
// ==========================================

export const generateTrackingUrl = (
    carrier,
    trackingNumber
) => {

    if (
        typeof carrier !== "string" ||
        typeof trackingNumber !== "string" ||
        !trackingNumber.trim()
    ) {
        throw new Error(
            "Transporteur ou numéro de suivi manquant."
        );
    }

    const normalizedCarrier = carrier.trim().toLowerCase();

    const normalizedNumber = trackingNumber
        .trim()
        .replace(/\s+/g, "")
        .toUpperCase();

    switch (normalizedCarrier) {

        case "colissimo":

            if (!/^[A-Z0-9]+$/.test(normalizedNumber)) {
                throw new Error(
                    "Numéro de suivi Colissimo invalide."
                );
            }

            return `https://www.laposte.fr/outils/suivre-vos-envois?code=${encodeURIComponent(normalizedNumber)}`;

        case "mondial_relay":

            if (!/^(?:\d{8}|\d{10}|\d{12})$/.test(normalizedNumber)) {
                throw new Error(
                    "Numéro de suivi Mondial Relay invalide."
                );
            }

            return "https://www.mondialrelay.fr/suivi-de-colis/";

        default:

            throw new Error(
                "Transporteur non pris en charge."
            );
    }
};