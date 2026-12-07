
import '../styles/Cart_summary.css';

function Cart_summary({
    totalCartPrice,
    discount,
    finalTotal,
    promoCode,
    setPromoCode,
    promoMessage,
    handlePromoCode,
    handleCheckout,
    deliveryMethod,
    deliveryPrice,
    acceptedCGV,
    isLoggedIn,
    onCreateAccount,
    setPromoMessage,
    setDiscount
}) {

    return (
        <div className="Cart_summary">
            <h2>Récapitulatif</h2>

            <div className="promoCode">
                <input
                    type="text"
                    placeholder="Code P."
                    value={promoCode}
                    onChange={(e) => {
                        setPromoCode(e.target.value);
                        setPromoMessage("");
                        setDiscount(0);
                    }}
                />

                <button
                    type="button"
                    onClick={handlePromoCode}
                    disabled={!promoCode}
                >
                    Appliquer le Code Promo
                </button>
            </div>

            {promoMessage && (
                <p
                    className={`promo_message ${
                        discount > 0 ? "promo_success" : "promo_error"
                    }`}
                    role="status"
                >
                    {promoMessage}
                </p>
            )}

            <div>
                <span>Sous-total </span>
                <span>{totalCartPrice.toFixed(2)} €</span>
            </div>

            {discount > 0 && (
                <div>
                    <span>Réduction </span>
                    <span>-{discount.toFixed(2)} €</span>
                </div>
            )}

            <div>
                <span>Livraison </span>
                <span>
                    {deliveryMethod === "pickup"
                        ? "Gratuite"
                        : `${deliveryPrice.toFixed(2)} €`}
                </span>
            </div>

            <div className="cartTotal">
                <strong>Total panier </strong>
                <strong>{finalTotal.toFixed(2)} €</strong>
            </div>

            <button
                className="cart_checkout_btn"
                onClick={handleCheckout}
                disabled={!acceptedCGV || !deliveryMethod}
            >
                Passer au paiement
            </button>

            {/* Mention de paiement sécurisé */}
            <div className="cart_secure_payment">
                <span aria-hidden="true">🔒</span>
                <div>
                    <strong>Paiement sécurisé par Stripe</strong>
                    <p>
                        Vos données bancaires sont traitées
                        de manière sécurisée par Stripe.
                    </p>
                </div>
            </div>

            {/* Proposition de création de compte */}
            {!isLoggedIn && (
                <div className="cart_create_account">
                    <strong>Vous n'avez pas encore de compte ?</strong>

                    <p>
                        Créez votre compte pour retrouver
                        facilement vos commandes et vos factures.
                    </p>

                    <button
                        type="button"
                        className="cart_create_account_btn"
                        onClick={onCreateAccount}
                    >
                        Créer mon compte
                    </button>

                    <p className="cart_guest_checkout">
                        Vous pouvez aussi commander sans créer de compte.
                    </p>
                </div>
            )}
        </div>
    );
}

export default Cart_summary;
