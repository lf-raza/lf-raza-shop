
import { useEffect } from "react";
import DOMPurify from "dompurify";

function ProductStructuredData({ product }) {
  useEffect(() => {
    if (!product) return;

    // Convertir la description HTML en texte brut
    const element = document.createElement("div");

    element.innerHTML = DOMPurify.sanitize(
      product.description ?? ""
    );

    const description = (
      element.textContent ?? ""
    ).replace(/\s+/g, " ").trim();

    // Construire une URL absolue pour l'image
    const imageUrl = product.image_url
      ? new URL(
          product.image_url,
          "https://lnf-raza.fr"
        ).href
      : null;
      
    // Construire les données structurées
    const structuredData = {
      "@context": "https://schema.org",
      "@type": "Product",

      productID: String(product.id),
      url: `https://lnf-raza.fr/Boutique/${product.id}`,

      name: product.name,
      description: description || product.name,

      ...(imageUrl && { image: imageUrl }),

      offers: {
        "@type": "Offer",
        url: `https://lnf-raza.fr/Boutique/${product.id}`,
        priceCurrency: "EUR",
        price: Number(product.price).toFixed(2),

        availability:
          Number(product.stock) > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",

        itemCondition: "https://schema.org/NewCondition"
      },

      brand: {
        "@type": "Brand",
        name: "L&F RAZA"
      }
    };

    // Créer la balise JSON-LD
    const script = document.createElement("script");

    script.type = "application/ld+json";
    script.setAttribute(
      "data-seo",
      "product-structured-data"
    );

    script.textContent = JSON.stringify(
      structuredData
    ).replace(/</g, "\\u003c");

    // Ajouter les données dans le head HTML
    document.head.appendChild(script);

    // Supprimer les données à la fermeture de la fiche
    return () => {
      script.remove();
    };

  }, [product]);

  return null;
}

export default ProductStructuredData;
