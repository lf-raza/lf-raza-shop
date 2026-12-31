// Adresse principale du site
const site = "https://lnf-raza.fr";

// Colonnes du catalogue Meta
const columns = [
    "id",
    "title",
    "description",
    "availability",
    "condition",
    "price",
    "link",
    "image_link",
    "brand"
];

// Convertir une description HTML en texte brut
function cleanText(value) {

    return String(value ?? "")
        .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
        .replace(/<\/?(?:br|p|div|li|h[1-6])\b[^>]*>/gi, " ")
        .replace(/<[^>]+>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/\s+/g, " ")
        .trim();
}

// Protéger les valeurs CSV
function escapeCsv(value) {

    return `"${String(value ?? "").replace(/"/g, '""')}"`;

}

// Construire une ligne par produit
function buildProductRow(product) {

    const name = cleanText(product.name);

    const quantityDescription = cleanText(
        product.quantityDescription
    );

    // Exemple : Vanille en gousses – Lot de 10 gousses
    const title = [name, quantityDescription]
        .filter(Boolean)
        .join(" – ");

    // Privilégier la description SEO pour Meta
    const description =
        cleanText(product.seo_description)
        || cleanText(product.description)
        || title;

    const price = Number(product.price);
    const stock = Number(product.stock);

    // Vérification des informations obligatoires
    if (
        !name ||
        !product.image_url?.trim() ||
        !Number.isFinite(price) ||
        price <= 0 ||
        product.stock == null ||
        !Number.isFinite(stock)
    ) {
        throw new Error(
            `Informations invalides pour le produit ${product.id}`
        );
    }

    // Construire une URL absolue pour l'image
    const imageUrl = new URL(
        product.image_url,
        site
    );

    if (
        imageUrl.protocol !== "https:" ||
        imageUrl.username ||
        imageUrl.password
    ) {
        throw new Error(
            `URL image invalide pour le produit ${product.id}`
        );
    }

    // Construire les données attendues par Meta
    const row = [
        String(product.id),

        title,

        description,

        stock > 0
            ? "in stock"
            : "out of stock",

        "new",

        `${price.toFixed(2)} EUR`,

        `${site}/Boutique/${product.id}`,

        imageUrl.href,

        "L&F RAZA"
    ];

    return row.map(escapeCsv).join(",");
}

// Génération du catalogue complet
export function buildMetaCsv(products, expectedIds) {

    // Vérifier que les produits sont présents
    if (!Array.isArray(products) || products.length === 0) {
        throw new Error("Catalogue vide");
    }

    const ids = new Set(
        products.map(product => String(product.id))
    );

    // Éviter d'envoyer un catalogue incomplet à Meta
    if (
        products.length !== expectedIds.length ||
        ids.size !== products.length ||
        expectedIds.some(id => !ids.has(String(id)))
    ) {
        throw new Error(
            "Catalogue incomplet ou identifiants en double"
        );
    }

    // Création de la ligne des en-têtes
    const header = columns.join(",");

    // Création des lignes produits
    const rows = products.map(buildProductRow);

    // Assemblage du fichier CSV
    return [header, ...rows, ""].join("\r\n");
}