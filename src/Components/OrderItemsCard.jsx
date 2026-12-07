
import "../styles/OrderItemsCard.css";

function OrderItemsCard({ orderItems }) {

    return (
        <div className="OrderItemsCard">

            <p className="OrderItemsCard_title">
                Produits commandés
            </p>

            {orderItems.map((item) => (

                <div
                    key={item.id}
                    className="OrderItemsCard_item"
                >

                    <div className="OrderItemsCard_header">

                        <span className="OrderItemsCard_name">
                            {item.products?.name}
                        </span>

                        <span className="OrderItemsCard_price">
                            {Number(item.unit_price).toFixed(2)} €
                        </span>

                    </div>

                    <p className="OrderItemsCard_quantity">
                        Quantité : {item.quantity}
                    </p>

                </div>
            ))}

        </div>
    );
}

export default OrderItemsCard;
