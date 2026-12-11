
import ProductCard from "../Components/ProductCard";
import AboutUs from "./AboutUs";
import Reviews from "../Components/Reviews";
import "../styles/Home.css";
import { useState } from "react";
import { Link } from "react-router-dom";

export default function Home({
  addToCart,
  removeFromCart,
  products = [],
  loadingProducts,
  productCategory = [],
  loadingProductCategory
}) {

  // ==========================================
  // CARROUSEL PRODUITS PHARES
  // ==========================================

  const [startIndex, setStartIndex] = useState(0);

  const filterProducts = products.filter(
    (product) => product.status === 1
  );

  const visibleProducts = filterProducts.length > 0
    ? Array.from({ length: Math.min(3, filterProducts.length) }, (_, index) =>
        filterProducts[(startIndex + index) % filterProducts.length]
      )
    : [];

  const previousProducts = () => {
    if (filterProducts.length === 0) return;

    setStartIndex((prev) =>
      (prev - 1 + filterProducts.length) % filterProducts.length
    );
  };

  const nextProducts = () => {
    if (filterProducts.length === 0) return;

    setStartIndex((prev) =>
      (prev + 1) % filterProducts.length
    );
  };

  // ==========================================
  // CARROUSEL CATÉGORIES - HOME
  // ==========================================

  const [startIndexHome, setStartIndexHome] = useState(0);

  const filterHome = productCategory.filter(
    (item) => item.status === 1
  );

  const currentCategory = filterHome.length > 0
    ? filterHome[startIndexHome % filterHome.length]
    : null;

  const previousHome = () => {
    if (filterHome.length === 0) return;

    setStartIndexHome((prev) =>
      (prev - 1 + filterHome.length) % filterHome.length
    );
  };

  const nextHome = () => {
    if (filterHome.length === 0) return;

    setStartIndexHome((prev) =>
      (prev + 1) % filterHome.length
    );
  };

  // ==========================================
  // CHARGEMENT
  // ==========================================

  if (loadingProducts || loadingProductCategory) {
    return <p>Chargement de la page...</p>;
  }

  // ==========================================
  // TITRE CATÉGORIE
  // ==========================================

  const categoryTitle = currentCategory?.description?.trim() || "";

  const titleWords = categoryTitle.split(/\s+/).filter(Boolean);

  const firstWord = titleWords[0] || "";
  const remainingWords = titleWords.slice(1).join(" ");

  // Gap provenant de Supabase
  const titleGap = Number(currentCategory?.title_gap);

  const safeTitleGap =
    Number.isFinite(titleGap) && titleGap >= 0
      ? titleGap
      : 400;

  return (
    <section className="Home">

      {/* ==========================================
          CARROUSEL CATÉGORIES
      ========================================== */}

      <div className="Home_carrousel">
      
        {currentCategory && (
          <div className="Home_hero_content">

            {/* TITRE + IMAGE */}
            <div className="Home_hero_visual">

              {/* FLECHE GAUCHE */}
              {filterHome.length > 1 && (
                <button
                  type="button"
                  className="Home_btnPreviousHome"
                  onClick={previousHome}
                  aria-label="Catégorie précédente"
                >
                  ←
                </button>
              )}

              <div className="Home_content-top">
                <h1
                  className="Home_title"
                  style={{
                    "--title-gap": `${safeTitleGap}px`
                  }}
                >
                  <span>{firstWord}</span>

                  {remainingWords && (
                    <span>{remainingWords}</span>
                  )}
                </h1>
              </div>

              <div className="Home_image-wrapper">
                <Link to="/Boutique" className="Home_imageLink">
                  <img
                    src={currentCategory.image_url}
                    alt={categoryTitle}
                    className="Home_image"
                  />
                </Link>
              </div>
              
              {/* FLECHE DROITE */}
              {filterHome.length > 1 && (
                <button
                  type="button"
                  className="Home_btnNextHome"
                  onClick={nextHome}
                  aria-label="Catégorie suivante"
                >
                  →
                </button>
              )}

            </div>

            {/* DESCRIPTION + LIEN BOUTIQUE */}
            <div className="Home_carrousel-infos">

              <h2>{currentCategory.description_text}</h2>

              <Link
                to="/Boutique"
                className="Home_carrousel-boutique"
              >
                Découvrez
                <br />
                nos produits
              </Link>

            </div>

          </div>
        )}


      </div>

      {/* ==========================================
          PRODUITS PHARES
      ========================================== */}

      <section className="Home_carrousel_products">

        <h1>Nos produits phares</h1>

        {filterProducts.length > 1 && (
          <button
            type="button"
            className="Home_btnNext_products"
            onClick={previousProducts}
            aria-label="Produits précédents"
          >
            ←
          </button>
        )}

        <div className="Home_productsList_products">

          {visibleProducts.map((product) => (
            <ProductCard
              key={product.id}
              addToCart={addToCart}
              removeFromCart={removeFromCart}
              product={product}
            />
          ))}

        </div>

        {filterProducts.length > 1 && (
          <button
            type="button"
            className="Home_btnPrevious_products"
            onClick={nextProducts}
            aria-label="Produits suivants"
          >
            →
          </button>
        )}

      </section>

      {/* ==========================================
          QUI SOMMES-NOUS
      ========================================== */}

      <section className="Home_AboutUs">
        <AboutUs />
      </section>

      {/* ==========================================
          AVIS CLIENTS
      ========================================== */}

      <section className="Home_Reviews">
        <Reviews />
      </section>

    </section>
  );
}
