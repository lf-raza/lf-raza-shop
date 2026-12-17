import OrderItemsCard from "./OrderItemsCard";
import { useState } from "react";
import "../styles/CurrentOrderClient.css";

function CurrentOrderClient({ orders, orderItems, downloadInvoice }) {

    const [openOrderId, setOpenOrderId] = useState(null);

    const openOrderItems = (orderId) => {
        setOpenOrderId((currentOrderId) =>
            currentOrderId === orderId ? null : orderId
        );
    };

    const statusLabels = {
        pending: "En attente de paiement",
        paid: "Commande confirmée",
        preparing: "En cours de préparation",
        shipped: "Commande expédiée",
        ready_for_pickup: "Prête à être retirée",
        delivered: "Commande livrée",
        cancelled: "Commande annulée",
        refunded: "Commande remboursée"
    };

    const formatPrice = (amount) => {
        const value = Number(amount);

        return Number.isFinite(value)
            ? value.toLocaleString("fr-FR", {
                style: "currency",
                currency: "EUR"
            })
            : "Montant indisponible";
    };

    const formatDate = (date) => {
        if (!date) return "Date indisponible";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Date indisponible";
        }

        return parsedDate.toLocaleString("fr-FR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    if (orders.length === 0) {
        return (
            <p className="no-current-orders">
                Vous n'avez aucune commande en cours.
            </p>
        );
    }

    return (
        <div className="CurrentOrderClient">

            {orders.map((order) => {

                const isOpen = openOrderId === order.id;

                const currentOrderItems = (orderItems ?? []).filter(
                    (item) => item.order_id === order.id
                );

                return (
                    <article
                        key={order.id}
                        className="CurrentOrderClient_card"
                    >

                        {/* EN-TÊTE */}

                        <div className="CurrentOrderClient_header">

                            <div className="CurrentOrderClient_identity">
                                <h2>Commande n°{order.id}</h2>

                                <p className="CurrentOrderClient_date">
                                    {formatDate(order.created_at)}
                                </p>
                            </div>

                            <span
                                className={`CurrentOrderClient_status status-${order.status}`}
                            >
                                {statusLabels[order.status] ?? "Statut indisponible"}
                            </span>

                        </div>

                        {/* MONTANT */}

                        <div className="CurrentOrderClient_total">
                            <span>Montant total</span>

                            <strong>
                                {formatPrice(order.total_amount)}
                            </strong>
                        </div>

                        {/* DÉTAILS PRODUITS */}

                        <div className="CurrentOrderClient_details">

                            <button
                                type="button"
                                className="CurrentOrderClient_detailsButton"
                                onClick={() => openOrderItems(order.id)}
                                aria-expanded={isOpen}
                                aria-controls={`order-details-${order.id}`}
                            >
                                <span>
                                    {isOpen
                                        ? "Masquer les produits"
                                        : "Voir les produits commandés"}
                                </span>

                                <span aria-hidden="true">
                                    {isOpen ? "−" : "+"}
                                </span>
                            </button>

                            {isOpen && (
                                <div
                                    id={`order-details-${order.id}`}
                                    className="CurrentOrderClient_items"
                                >
                                    <OrderItemsCard
                                        orderItems={currentOrderItems}
                                    />
                                </div>
                            )}

                        </div>

                        {/* FACTURE */}

                        <div className="CurrentOrderClient_actions">

                            <button
                                type="button"
                                className="invoice-download"
                                onClick={async () => {
                                    try {
                                        await downloadInvoice(order.id);
                                    } catch (error) {
                                        console.error(error);
                                        alert(
                                            error.message ||
                                            "Impossible de télécharger la facture."
                                        );
                                    }
                                }}
                            >
                                Télécharger ma facture
                            </button>

                        </div>

                    </article>
                );
            })}

        </div>
    );
}

export default CurrentOrderClient;