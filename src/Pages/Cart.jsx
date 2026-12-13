import { supabase } from '../lib/supabaseClient';
import '../styles/Cart.css';
import { useState, useEffect, useRef } from "react";
import {trackViewCart, trackBeginCheckout} from "../lib/tracking"; 
import Cart_summary from "../Components/Cart_summary.jsx";
import Cart_products from '../Components/Cart_products.jsx';
import { Link, useNavigate } from "react-router-dom";


function Cart({addToCart, increaseQuantity, decreaseQuantity, removeFromCart, cart, products, loadingProducts,session}) {

  const navigate = useNavigate();
  
  const [deliveryMethods, setDeliveryMethods] = useState([]);
  const [deliveryMethod, setDeliveryMethod] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [discount, setDiscount] = useState(0);
  const [acceptedCGV, setAcceptedCGV] = useState(false);

  // Tracking consultation du panier
  const cartTracked = useRef(false);

  useEffect(() => {
    if (loadingProducts || cart.length === 0) return;

    if (cartTracked.current) return;

    trackViewCart(
      cart.map((item) => ({
        id: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: item.quantity
      }))
    );

    cartTracked.current = true;

  }, [cart, loadingProducts]);

  const totalCartPrice = cart.reduce((acc, item) => acc + item.price*item.quantity,0)


  useEffect(()=>{
    const fetchDeliveryMethods = async () => {
      const {data, error} = await supabase
        .from("delivery_methods")
        .select("code,label,price_cents")
        .eq("active", true)

      if (error) {
        console.error("Erreur modes de livraison :", error);
        return;
      }
      setDeliveryMethods(data);
    };
    fetchDeliveryMethods();
  },[]);

  const selectedDelivery = deliveryMethods.find((method) => method.code === deliveryMethod);

  const deliveryPrice = (selectedDelivery?.price_cents ?? 0) / 100;

  const hasCatering = cart.some((item) => {
    const product = products.find((p) => p.id === item.id);

    return product?.product_category_id === 3;
  });

  const hasShipping = cart.some((item) => {
    const product = products.find((p) => p.id === item.id);

    return product?.product_category_id !== 3;
  });

  const cartType =
    hasCatering && hasShipping
      ? "mixed"
      : hasCatering
        ? "catering"
        : "shipping";

  useEffect(() => {
    if (cartType === "catering") {
      setDeliveryMethod("pickup");
    }

    if (cartType !== "catering") {
      setDeliveryMethod("");
    }
  }, [cartType]);

  const handlePromoCode = async() => {

    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/promo/check`,{
      method: "post",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        promoCode,
        totalCartPrice,
      })
    })

    const data = await response.json();


    if (!response.ok) {
    setDiscount(0);
    setPromoMessage(data.message || "Code promo invalide.");
    return;
    }

    setDiscount(data.discountAmount);
    setPromoMessage(data.message || "Code promo appliqué !");

  };

  const finalTotal = Math.max(totalCartPrice - discount + deliveryPrice,0);

  const handleCheckout = async () => {
    // Vérification de l'acceptation des CGU/CGV
    if (!acceptedCGV) {
      return;
    }

    // Vérification du mode de livraison
    if (!deliveryMethod) {
      return;
    }
    try{

      // 1. Récupérer la session Supabase actuelle
      const {
          data: { session: currentSession },
          error: sessionError
      } = await supabase.auth.getSession();

      if (sessionError) {
          throw sessionError;
      }

      const headers = {
      "Content-Type" : "application/json",
      };

      // 3. Ajouter le token si le client est connecté
      if (currentSession?.access_token) {
          headers.Authorization =
              `Bearer ${currentSession.access_token}`;
      }

      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/stripe/create-checkout-session`,{
        method: "post",
        headers: headers,
        body: JSON.stringify({
          cart,
          deliveryMethod,
          promoCode,
          acceptedCGV,
        })
      })

      const data = await response.json();

      if (response.ok && data.url) {

        // Sauvegarder temporairement la preuve de retour
        try {
          sessionStorage.removeItem("lnfraza_checkout");

          if (data.sessionId && data.checkoutProof) {
            sessionStorage.setItem(
              "lnfraza_checkout",
              JSON.stringify({
                sessionId: data.sessionId,
                checkoutProof: data.checkoutProof,
                cartSnapshot: JSON.stringify(cart)
              })
            );
          }
        } catch {
          console.warn(
            "Vérification du retour indisponible dans cet onglet."
          );
        }

        // Tracking début du paiement
        trackBeginCheckout(
          cart.map((item) => ({
            id: item.id,
            name: item.name,
            price: Number(item.price),
            quantity: item.quantity
          }))
        );

        // Redirection vers Stripe
        window.location.href = data.url;

      } else {
        console.error(
          "Erreur création session Stripe :",
          data.error || data.message
        );
      }
      
    } catch(error) {
      console.error("Erreur checkout :", error);
    }
  };

  if (loadingProducts) {
    return <p>Chargement du panier...</p>
  }

  if (cart.length === 0 ) {
    return (
      <div className="Cart">
        <div className="Cart_container">
          <h1>Panier</h1>
          <p className="cart_empty">
            Le panier est vide
          </p>
        </div>
      </div>
    )
  }

  return ( 
    <main className="Cart">

      <h1>Votre Panier</h1>  

      <div className="Cart_content">

        <section className="Cart_productsList">
          <Cart_products
            cart={cart}
            increaseQuantity={increaseQuantity}
            decreaseQuantity={decreaseQuantity}
            removeFromCart={removeFromCart}
          />
        </section>

        <div className="Cart_checkout">

          
          <section className="Cart_delivery">

            {cartType === "shipping" && (
              <>
                <h2>Mode de livraison</h2>

                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                >
                  <option value="">Choisir un mode de livraison</option>

                  {deliveryMethods.map((method) => (
                    <option key={method.code} value={method.code}>
                      {method.label} - {" "}
                      {(method.price_cents / 100).toFixed(2)} €
                    </option>
                  ))}
                </select>
              </>
            )}

            {cartType === "catering" && (
              <>
                <h2>Retrait de votre commande</h2>

                <p>
                  Les nems et samoussas sont disponibles
                  uniquement en retrait à domicile
                  sur rendez-vous. Veuillez nous contacter par mail ou par téléphone pour convenir d'un créneau.
                </p>

                <p>
                  Aucun frais de livraison n'est appliqué.
                </p>
              </>
            )}

            {cartType === "mixed" && (
              <>
                <h2>Livraison et retrait</h2>

                <p>
                  Les nems et samoussas sont à retirer
                  à domicile sur rendez-vous.
                </p>

                <p>
                  Les autres produits seront expédiés
                  selon le mode de livraison choisi :
                </p>

                <select
                  value={deliveryMethod}
                  onChange={(e) => setDeliveryMethod(e.target.value)}
                >
                  <option value="">Choisir un mode de livraison</option>

                  {deliveryMethods.map((method) => (
                    <option key={method.code} value={method.code}>
                      {method.label} - {" "}
                      {(method.price_cents / 100).toFixed(2)} €
                    </option>
                  ))}
                </select>
              </>
            )}

          </section>

          <section className="Cart_CGV">
            <label className="Cart_CGV_label">
              <input
                type="checkbox"
                checked={acceptedCGV}
                onChange={(e) => setAcceptedCGV(e.target.checked)}
              />

              <span>
                J'ai lu et j'accepte les{" "}
                <Link
                  to="/CGUCGV"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Conditions Générales d'Utilisation
                  et de Vente (CGU/CGV)
                </Link>.
              </span>
            </label>
          </section>

          <section className="Cart_summaryContent">
            <Cart_summary 
              totalCartPrice={totalCartPrice}
              discount={discount}
              finalTotal={finalTotal}
              promoCode={promoCode}
              setPromoCode={setPromoCode}
              promoMessage={promoMessage}
              handlePromoCode={handlePromoCode}
              handleCheckout={handleCheckout}  
              deliveryMethod={deliveryMethod}
              deliveryPrice={deliveryPrice}
              acceptedCGV={acceptedCGV}   
              setPromoMessage={setPromoMessage}
              setDiscount={setDiscount}
              isLoggedIn={!!session}
              onCreateAccount={() => navigate("/LoginPage?signup=true")}
            />
          </section>

        </div>
      </div>
    </main>
  );     
}

export default Cart;