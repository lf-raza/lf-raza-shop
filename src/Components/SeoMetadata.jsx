
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import DOMPurify from "dompurify";

const defaultSeo = {
  title: "L&F RAZA | Vanille Bourbon de Madagascar",
  description:
    "Découvrez notre sélection de vanille Bourbon de Madagascar : gousses, poudre de vanille et produits malgaches. Commandez en ligne chez L&F RAZA.",
};

const noindexPages = [
  "/Cart",
  "/MyAccount",
  "/AdminPage",
  "/LoginPage",
  "/Success",
  "/forgot-password",
  "/reset-password",
];

const seoPages = {
  "/": defaultSeo,

  "/Boutique": {
    title: "Boutique de vanille de Madagascar | L&F RAZA",
    description:
      "Découvrez nos gousses et notre poudre de vanille Bourbon de Madagascar, ainsi que notre sélection de produits malgaches.",
  },

  "/AboutUs": {
    title: "Notre histoire | L&F RAZA",
    description:
      "Découvrez L&F RAZA, notre boutique dédiée à la vanille Bourbon de Madagascar et aux spécialités malgaches.",
  },

  "/FAQ": {
    title: "Questions fréquentes | L&F RAZA",
    description:
      "Retrouvez les réponses à vos questions sur les produits, les commandes et les livraisons L&F RAZA.",
  },

  "/Livraison": {
    title: "Livraison et retrait | L&F RAZA",
    description:
      "Consultez les informations de livraison et de retrait de vos commandes L&F RAZA.",
  },

  "/ContactForm": {
    title: "Nous contacter | L&F RAZA",
    description:
      "Une question sur nos produits ou votre commande ? Contactez L&F RAZA.",
  },

  "/CGUCGV": {
  title: "Conditions générales de vente | L&F RAZA",
  description:
    "Consultez les conditions générales d'utilisation et de vente de la boutique L&F RAZA.",
    },

    "/MentionsLegales": {
    title: "Mentions légales | L&F RAZA",
    description:
        "Retrouvez les informations légales relatives à l'éditeur et à l'hébergement du site L&F RAZA.",
    },

    "/Privacy": {
    title: "Politique de confidentialité | L&F RAZA",
    description:
        "Découvrez comment L&F RAZA collecte, utilise et protège vos données personnelles.",
    },

    "/CookiesPolicy": {
    title: "Politique de cookies | L&F RAZA",
    description:
        "Découvrez les informations relatives aux cookies et aux technologies de stockage utilisés sur L&F RAZA.",
    },

    "/Retractation": {
    title: "Droit de rétractation | L&F RAZA",
    description:
        "Consultez les modalités d'exercice du droit de rétractation pour les commandes éligibles chez L&F RAZA.",
    },
};

export default function SeoMetadata({
  products,
  loadingProducts,
}) {
  const { pathname } = useLocation();

  useEffect(() => {
    let seo = seoPages[pathname];

    // Identifier une fiche produit
    const productMatch = pathname.match(/^\/Boutique\/(\d+)$/);

    if (productMatch) {
      const productId = Number(productMatch[1]);

      const product = products.find(
        (item) => item.id === productId
      );

      if (loadingProducts) {
        seo = {
          title: "Chargement du produit | L&F RAZA",
          description: "Découvrez les produits L&F RAZA.",
        };
      } else if (product) {
        // Nettoyer les balises HTML de la description
        const element = document.createElement("div");

        element.innerHTML = DOMPurify.sanitize(
          product.description ?? ""
        );

        const description = (
          element.textContent ?? ""
        ).replace(/\s+/g, " ").trim();

        // Utiliser les métadonnées SEO personnalisées
        // avec les informations commerciales en secours
        seo = {
          title: `${product.seo_title?.trim() || product.name} | L&F RAZA`,

          description:
            product.seo_description?.trim() ||
            (description
              ? description.slice(0, 155)
              : `Découvrez ${product.name} dans notre boutique L&F RAZA.`),
        };

      } else {
        seo = {
          title: "Produit introuvable | L&F RAZA",
          description: "Ce produit n'est pas disponible.",
        };
      }
    }

    // Éviter de conserver les métadonnées
    // de la page précédente
    seo ??= defaultSeo;

    document.title = seo.title;


    // Définir l'URL canonique de la page actuelle
    const canonicalUrl = `https://lnf-raza.fr${pathname}`;

    // Rechercher la balise canonical existante
    let canonicalLink = document.querySelector(
      'link[rel="canonical"]'
    );

    // La créer si elle n'existe pas
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }

    // Mettre à jour son adresse selon la page
    canonicalLink.setAttribute("href", canonicalUrl);


    // Vérifier si la page doit être exclue de Google
    const shouldNoindex = noindexPages.includes(pathname);

    // Récupérer ou créer la balise robots
    let robotsMeta = document.querySelector(
    'meta[name="robots"]'
    );

    if (!robotsMeta) {
    robotsMeta = document.createElement("meta");
    robotsMeta.setAttribute("name", "robots");
    document.head.appendChild(robotsMeta);
    }

    // Définir les instructions pour Google
    robotsMeta.setAttribute(
    "content",
    shouldNoindex ? "noindex, follow" : "index, follow"
    );

    const metaDescription = document.querySelector(
      'meta[name="description"]'
    );

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        seo.description
      );
    }
  }, [pathname, products, loadingProducts]);

  return null;
}
