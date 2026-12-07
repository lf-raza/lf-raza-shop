
import '../styles/ProductCard.css';
import { Link } from "react-router-dom";

function ProductCard({ product, addToCart, removeFromCart }) {

    // Vérifier si le produit est en rupture de stock
    const isOutOfStock = Number(product.stock) <= 0;

    return (
        <div className="ProductCard">

            <Link
                to={`/Boutique/${product.id}`}
                className="ProductCard_produit"
            >
                <h3>{product.name}</h3>
            </Link>

            {/* Cadre de l'image */}
            <div className="ProductCard_imgContainer">
                <Link
                    to={`/Boutique/${product.id}`}
                    className="ProductCard_produit"
                >
                    <img
                        src={product.image_url}
                        alt={product.name}
                        className="ProductCard_img"
                    />
                </Link>
            </div>

            <p className="ProductCard_description">
                {product.quantityDescription}
            </p>

            <p className="ProductCard_price">
                {Number(product.price).toFixed(2).replace(".", ",")} €
            </p>

            <div className="ProductCard_actions">

                <button
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock}
                    className={
                        isOutOfStock
                            ? "ProductCard_outOfStockButton"
                            : ""
                    }
                >
                    {isOutOfStock
                        ? "Rupture de stock"
                        : "Ajouter au panier"}
                </button>

                <Link
                    to={`/Boutique/${product.id}`}
                    className="ProductCard_produit"
                >
                    En savoir plus
                </Link>

            </div>

            {/*
            <span>
                <button onClick={() => removeFromCart(product.id)}>
                    Supprimer panier
                </button>
            </span>
            */}

        </div>
    );
}

export default ProductCard;
