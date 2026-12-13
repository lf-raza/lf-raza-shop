import ProductStructuredData from "../Components/ProductStructuredData";
import { useParams } from "react-router-dom";
import '../styles/ProductPage.css';
import DOMPurify from "dompurify";
import { useEffect, useRef } from "react";
import { trackViewItem } from "../lib/tracking";

function ProductPage({ addToCart, products, loadingProducts }) {

    const { id } = useParams();

    const product = products.find(
        (product) => product.id === Number(id)
    );

    // Tracking consultation produit
    const lastTrackedProduct = useRef(null);

    useEffect(() => {
        if (loadingProducts || !product) return;

        if (lastTrackedProduct.current === product.id) return;

        trackViewItem({
            id: product.id,
            name: product.name,
            price: Number(product.price)
        });

        lastTrackedProduct.current = product.id;

    }, [product, loadingProducts]);

    if (loadingProducts) {
        return <p>Chargement de la page produit...</p>;
    }

    if (!product) {
        return <p>Produit introuvable</p>;
    }

    // Vérifier si le produit est en rupture de stock
    const isOutOfStock = Number(product.stock) <= 0;

    return (
        <main className="product-page">

            <ProductStructuredData product={product} />

            <section className="product-page_left">
                <h1>{product.name}</h1>

                <img
                    src={product.image_url}
                    alt={product.name}
                    className="product-page_img"
                />
            </section>

            <section className="product-page_right">

                <div className="product-page_right-row">
                    <h2>{Number(product.price).toFixed(2)} €</h2>
                    <span> - {product.quantityDescription}</span>
                </div>

                <div
                    className="product-page_description"
                    dangerouslySetInnerHTML={{
                        __html: DOMPurify.sanitize(
                            product.description ?? "",
                            {
                                ALLOWED_TAGS: ["strong", "br", "p", "em"],
                                ALLOWED_ATTR: []
                            }
                        )
                    }}
                />

                <button
                    onClick={() => addToCart(product)}
                    disabled={isOutOfStock}
                    className={
                        isOutOfStock
                            ? "product-page_outOfStockButton"
                            : ""
                    }
                >
                    {isOutOfStock
                        ? "Rupture de stock"
                        : "Ajouter au panier"}
                </button>

            </section>

        </main>
    );
}

export default ProductPage;
