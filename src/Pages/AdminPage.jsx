
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import "../styles/AdminPage.css";
import ReviewValidation from "../Components/ReviewValidation";
import { downloadInvoice } from "../utils/downloadInvoice";

function AdminPage() {

    // ==========================================
    // 1. STATES
    // ==========================================

    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    const [orderItems, setOrderItems] = useState([]);
    const [loadingOrderItems, setLoadingOrderItems] = useState(true);

    const [openOrderId, setOpenOrderId] = useState(null);

    // Incidents de paiement
    const [incidents, setIncidents] = useState([]);
    const [loadingIncidents, setLoadingIncidents] = useState(true);
    const [incidentsError, setIncidentsError] = useState(null);


    // ==========================================
    // 2. RECUPERER LES COMMANDES
    // ==========================================

    const fetchOrders = async () => {

        try {

            const { data, error } = await supabase
                .from("orders")
                .select("*")
                .order("id", { ascending: true });

            if (error) {
                console.error("Erreur Supabase Orders :", error);
                return;
            }

            setOrders(data ?? []);

        } catch (error) {

            console.error("Erreur inattendue orders :", error);

        } finally {

            setLoadingOrders(false);
        }
    };


    // ==========================================
    // 3. RECUPERER LES PRODUITS COMMANDES
    // ==========================================

    const fetchOrderItems = async () => {

        try {

            const { data, error } = await supabase
                .from("order_items")
                .select(`
                    *,
                    products(
                        id,
                        name
                    )
                `)
                .order("id", { ascending: true });

            if (error) {
                console.error("Erreur Supabase orderItems :", error);
                return;
            }

            setOrderItems(data ?? []);

        } catch (error) {

            console.error("Erreur inattendue orderItems :", error);

        } finally {

            setLoadingOrderItems(false);
        }
    };


    // ==========================================
    // 4. RECUPERER LES INCIDENTS DE PAIEMENT
    // ==========================================

    const fetchIncidents = async () => {

        setLoadingIncidents(true);
        setIncidentsError(null);

        try {

            const { data, error } = await supabase
                .from("order_processing_incidents")
                .select(`
                    id,
                    stripe_session_id,
                    error_message,
                    attempts,
                    status,
                    created_at
                `)
                .eq("status", "open")
                .order("created_at", { ascending: false });

            if (error) {
                throw error;
            }

            setIncidents(data ?? []);

        } catch (error) {

            console.error(
                "Erreur récupération incidents :",
                error
            );

            setIncidentsError(
                "Impossible de charger les incidents de paiement."
            );

        } finally {

            setLoadingIncidents(false);
        }
    };


    // ==========================================
    // 5. CHARGEMENT INITIAL
    // ==========================================

    useEffect(() => {

        fetchOrders();
        fetchOrderItems();
        fetchIncidents();

    }, []);


    // ==========================================
    // 6. MODIFIER LE STATUT D'UNE COMMANDE
    // ==========================================

    const updateOrderStatus = async (orderId, newStatus) => {

        try {

            const updateData = {
                status: newStatus
            };

            if (newStatus === "delivered") {
                updateData.delivered_at = new Date().toISOString();
            }

            const { data, error } = await supabase
                .from("orders")
                .update(updateData)
                .eq("id", orderId)
                .select();

            if (error) {
                console.error(
                    "Erreur Supabase orders_status :",
                    error
                );
                return;
            }

            if (!data?.length) {
                console.error(
                    "Commande non modifiée :",
                    orderId
                );
                return;
            }

            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order.id === orderId
                        ? { ...order, ...data[0] }
                        : order
                )
            );

        } catch (error) {

            console.error(
                "Erreur inattendue orders_status :",
                error
            );
        }
    };


    // ==========================================
    // 7. OUVRIR LES DETAILS D'UNE COMMANDE
    // ==========================================

    const openOrderItems = (orderId) => {

        setOpenOrderId((currentOrderId) =>
            currentOrderId === orderId
                ? null
                : orderId
        );
    };


    // ==========================================
    // 8. CLASSER LES COMMANDES
    // ==========================================

    const newOrders = orders.filter(
        (order) => order.status === "paid"
    );

    const currentOrders = orders.filter(
        (order) =>
            !["paid", "delivered", "cancelled"].includes(
                order.status
            )
    );

    const oldOrders = orders.filter(
        (order) =>
            ["delivered", "cancelled"].includes(
                order.status
            )
    );


    // ==========================================
    // 9. AFFICHAGE D'UN TABLEAU DE COMMANDES
    // ==========================================

    const renderOrdersTable = (filteredOrders) => {

        if (filteredOrders.length === 0) {
            return null;
        }

        return (

            <div className="admin-table-wrapper">

                <table>

                    <thead>
                        <tr>
                            <th>id</th>
                            <th>créée le</th>
                            <th>user id</th>
                            <th>email</th>
                            <th>Nom</th>
                            <th>téléphone</th>
                            <th>Montant</th>
                            <th>statut</th>
                            <th>détails</th>
                            <th>Facture PDF</th>
                        </tr>
                    </thead>

                    <tbody>

                        {filteredOrders.map((order) => (

                            <tr
                                key={order.id}
                                className="orders"
                            >

                                <td>{order.id}</td>

                                <td>
                                    {new Date(
                                        order.created_at
                                    ).toLocaleString("fr-FR", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit"
                                    })}
                                </td>

                                <td>{order.user_id}</td>

                                <td>{order.customer_email}</td>

                                <td>{order.customer_name}</td>

                                <td>{order.customer_phone}</td>

                                <td>
                                    {Number(
                                        order.total_amount
                                    ).toFixed(2)} €
                                </td>

                                <td>

                                    <select
                                        value={order.status}
                                        onChange={(e) =>
                                            updateOrderStatus(
                                                order.id,
                                                e.target.value
                                            )
                                        }
                                    >
                                        <option value="paid">
                                            Nouvelle Commande
                                        </option>

                                        <option value="processing">
                                            En préparation
                                        </option>

                                        <option value="shipped">
                                            Expédiée
                                        </option>

                                        <option value="delivered">
                                            Livrée
                                        </option>

                                        <option value="cancelled">
                                            Annulée
                                        </option>
                                    </select>

                                </td>

                                <td>

                                    <button
                                        className="orderItems_open"
                                        onClick={() =>
                                            openOrderItems(order.id)
                                        }
                                    >
                                        {openOrderId === order.id
                                            ? "-"
                                            : "+"}
                                    </button>

                                    {openOrderId === order.id && (

                                        <table className="orderItems">

                                            <thead>
                                                <tr>
                                                    <th>Nom item</th>
                                                    <th>quantité</th>
                                                    <th>Prix</th>
                                                </tr>
                                            </thead>

                                            <tbody>

                                                {orderItems
                                                    .filter(
                                                        (item) =>
                                                            item.order_id ===
                                                            order.id
                                                    )
                                                    .map((item) => (

                                                        <tr
                                                            key={item.id}
                                                            className="orderItemsUnit"
                                                        >
                                                            <td>
                                                                {item.products?.name}
                                                            </td>

                                                            <td>
                                                                {item.quantity}
                                                            </td>

                                                            <td>
                                                                {Number(
                                                                    item.unit_price
                                                                ).toFixed(2)} €
                                                            </td>
                                                        </tr>
                                                    ))}

                                            </tbody>

                                        </table>
                                    )}

                                </td>
                                <td>
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                await downloadInvoice(order.id);
                                            } catch (error) {
                                                console.error(error);
                                                alert(error.message);
                                            }
                                        }}
                                    >
                                        Télécharger ma facture
                                    </button>
                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>
        );
    };


    // ==========================================
    // 10. CHARGEMENT
    // ==========================================

    if (loadingOrders || loadingOrderItems) {

        return (
            <div>Chargement de la page en cours...</div>
        );
    }


    // ==========================================
    // 11. AFFICHAGE DE LA PAGE ADMIN
    // ==========================================

    return (

        <div className="AdminPage">

            {/* ==================================
                INCIDENTS DE PAIEMENT
            ================================== */}

            <section className="admin-incidents">

                <h1>
                    Incidents de paiement
                    {" "}
                    ({incidents.length})
                </h1>

                {loadingIncidents ? (

                    <p>Chargement des incidents...</p>

                ) : incidentsError ? (

                    <p role="alert">
                        {incidentsError}
                    </p>

                ) : incidents.length === 0 ? (

                    <p>
                        Aucun incident de paiement à traiter.
                    </p>

                ) : (

                    <div className="admin-table-wrapper">

                        <table>

                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Session Stripe</th>
                                    <th>Erreur</th>
                                    <th>Tentatives</th>
                                    <th>Statut</th>
                                </tr>
                            </thead>

                            <tbody>

                                {incidents.map((incident) => (

                                    <tr key={incident.id}>

                                        <td>
                                            {new Date(
                                                incident.created_at
                                            ).toLocaleString("fr-FR")}
                                        </td>

                                        <td>
                                            {incident.stripe_session_id}
                                        </td>

                                        <td>
                                            {incident.error_message}
                                        </td>

                                        <td>
                                            {incident.attempts}
                                        </td>

                                        <td>
                                            À traiter
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>


            {/* ==================================
                NOUVELLES COMMANDES
            ================================== */}

            <h1>
                Nouvelles Commandes ({newOrders.length})
            </h1>

            {renderOrdersTable(newOrders)}


            {/* ==================================
                COMMANDES EN COURS
            ================================== */}

            <h1>
                Commandes en cours ({currentOrders.length})
            </h1>

            {renderOrdersTable(currentOrders)}


            {/* ==================================
                HISTORIQUE DES COMMANDES
            ================================== */}

            <h1>
                Historique des commandes ({oldOrders.length})
            </h1>

            {renderOrdersTable(oldOrders)}


            {/* ==================================
                VALIDATION DES AVIS
            ================================== */}

            <section className="ReviewValidation">

                <ReviewValidation />

            </section>

        </div>
    );
}

export default AdminPage;
