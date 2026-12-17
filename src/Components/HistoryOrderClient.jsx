
import OrderItemsCard from "./OrderItemsCard";
import { useState } from "react";
import "../styles/HistoryOrderClient.css";

function HistoryOrderClient({ orders, orderItems, downloadInvoice }) {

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

        return amount != null && Number.isFinite(value)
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
            <p className="no-history-orders">
                Vous n'avez pas encore d'historique de commandes.
            </p>
        );
    }

    return (
        <div className="HistoryOrderClient">

            {orders.map((order) => {

                const isOpen = openOrderId === order.id;

                // Uniquement les produits de cette commande
                const currentOrderItems = (orderItems ?? []).filter(
                    (item) => item.order_id === order.id
                );

                return (
                    <article
                        key={order.id}
                        className="HistoryOrderClient_card"
                    >

                        {/* EN-TÊTE */}

                        <div className="HistoryOrderClient_header">

                            <div className="HistoryOrderClient_identity">
                                <h2>Commande n°{order.id}</h2>

                                <p className="HistoryOrderClient_date">
                                    {formatDate(order.created_at)}
                                </p>
                            </div>

                            <span
                                className={`HistoryOrderClient_status status-${order.status}`}
                            >
                                {statusLabels[order.status] ?? "statut indisponible"}
                            </span>

                        </div>

                        {/* MONTANT */}

                        <div className="HistoryOrderClient_total">
                            <span>Montant total</span>

                            <strong>
                                {formatPrice(order.total_amount)}
                            </strong>
                        </div>

                        {/* DÉTAILS DES PRODUITS */}

                        <div className="HistoryOrderClient_details">

                            <button
                                type="button"
                                className="HistoryOrderClient_detailsButton"
                                onClick={() => openOrderItems(order.id)}
                                aria-expanded={isOpen}
                                aria-controls={`history-details-${order.id}`}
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
                                    id={`history-details-${order.id}`}
                                    className="HistoryOrderClient_items"
                                >
                                    <OrderItemsCard
                                        orderItems={currentOrderItems}
                                    />
                                </div>
                            )}

                        </div>

                        {/* FACTURE */}

                        <div className="HistoryOrderClient_actions">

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

export default HistoryOrderClient;
