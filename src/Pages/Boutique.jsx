import ProductCard from "../Components/ProductCard";
import '../styles/Boutique.css';



function Boutique({addToCart, removeFromCart, products, loadingProducts, productCategory, loadingProductCategory}) {

  if (loadingProducts || loadingProductCategory)  {
    return <p>Chargement des produits...</p>
  }

return (
  <div className="Boutique">
    <h1>Boutique</h1>

    {productCategory
      .filter((product) => product.status === 1)
      .map((product) => {
        const categoryProducts = products.filter(
          (products) =>
            products.status === 1 &&
            products.product_category_id === product.id
        );

        if (categoryProducts.length === 0) {
          return null;
        }

        return (
          <div key={product.id} className={`Boutique_category Boutique_category_${product.slug}`}>
            <div className="Boutique_category-line"></div>

            <h2>{product.name}</h2>

            <div className="Boutique_category-line"></div>

            {product.slug === "traiteur" && (
              <div className="Boutique_traiteur-info">
                <h3>Informations – Service traiteur</h3>

                <p>Nos nems et samoussas sont préparés sur commande.</p>

                <p>
                  <strong>Retrait sur rendez-vous :</strong> à notre domicile,
                  après confirmation de votre commande.
                </p>

                <p>
                  <strong>Événements et commandes de plus de 30 € :</strong>{" "}
                  contactez-nous pour une prestation adaptée.
                  Livraison possible uniquement après accord préalable.
                </p>

                <p>
                  Aucun envoi par transporteur pour les produits traiteur.
                </p>
              </div>
            )}

            <div className="Boutique_products">
              {categoryProducts.map((products) => (
                <ProductCard
                  key={products.id}
                  addToCart={addToCart}
                  removeFromCart={removeFromCart}
                  product={products}
                />
              ))}
            </div>
          </div>
        );
      })}
  </div>
);
}

export default Boutique;