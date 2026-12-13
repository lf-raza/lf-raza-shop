
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import { writeFile } from "node:fs/promises";

const SITE_URL = "https://lnf-raza.fr";

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Variables Supabase manquantes");
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Pages publiques fixes
const staticPages = [
  "/",
  "/Boutique",
  "/AboutUs",
  "/ContactForm",
  "/FAQ",
  "/Livraison",
  "/CGUCGV",
  "/MentionsLegales",
  "/Privacy",
  "/CookiesPolicy",
  "/Retractation",
];

async function generateSitemap() {
  // 1. Récupérer les catégories actives
  const { data: categories, error: categoryError } =
    await supabase
      .from("product_category")
      .select("id")
      .eq("status", 1);

  if (categoryError) {
    throw categoryError;
  }

  // 2. Récupérer les produits actifs
  const { data: products, error: productError } =
    await supabase
      .from("products")
      .select("id, product_category_id")
      .eq("status", 1);

  if (productError) {
    throw productError;
  }

  // 3. Conserver les produits des catégories actives
  const activeCategoryIds = new Set(
    categories.map((category) => category.id)
  );

  const activeProducts = products.filter((product) =>
    activeCategoryIds.has(product.product_category_id)
  );

  if (activeProducts.length === 0) {
    throw new Error(
      "Aucun produit actif trouvé : génération interrompue."
    );
  }

  // 4. Construire les URL des produits
  const productPages = activeProducts.map(
    (product) => `/Boutique/${encodeURIComponent(product.id)}`
  );

  const allPages = [...staticPages, ...productPages];

  // 5. Générer le XML
  const urls = allPages.map((page) => {
    const url = `${SITE_URL}${page}`;

    return `  <url>
    <loc>${url}</loc>
  </url>`;
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;

  // 6. Écrire le fichier
  await writeFile(
    new URL("../public/sitemap.xml", import.meta.url),
    sitemap,
    "utf8"
  );

  console.log(
    `Sitemap généré : ${allPages.length} pages, dont ${activeProducts.length} produits.`
  );
}

generateSitemap().catch((error) => {
  console.error("Erreur génération sitemap :", error.message);
  process.exitCode = 1;
});
