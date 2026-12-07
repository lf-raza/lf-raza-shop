import { useState, useEffect } from "react";
import {supabase} from "../lib/supabaseClient";
import InfoClient from "../Components/InfoClient";
import CurrentOrderClient from "../Components/CurrentOrderClient";
import HistoryOrderClient from "../Components/HistoryOrderClient";
import { downloadInvoice } from "../utils/downloadInvoice";
import { useNavigate } from "react-router-dom";
import "../styles/MyAccount.css";

function MyAccount({user, profile, setProfile}) {

    const [orders, setOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(true);

    const [isSelected, setIsSelected] = useState("currentOrder");

    const navigate = useNavigate();

    const [loggingOut, setLoggingOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const [deleteMessage, setDeleteMessage] = useState("");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [deleteConfirmation, setDeleteConfirmation] = useState("");
    const [deletingAccount, setDeletingAccount] = useState(false);

    const fetchOrders = async () => {
        try {
          const { data : ordersData, error: ordersError } = await supabase
            .from("orders")
            .select(`
                *,
                order_items (
                    *,
                    products(
                        id,
                        name
                    )
                )              
            `)
            .eq("user_id", user.id)
            .order("id", { ascending: true });
    
          if (ordersError) {
            console.error(`Erreur Supabase Orders :`, ordersError);
            return;
          }
    
          console.log(`orders Supabase :`, ordersData);
          setOrders(ordersData);


        } catch (error) {
          console.error(`Erreur inattendue orders :`, error);
        } finally {
          setLoadingOrders(false);
        }
    };

  
    
    useEffect(() => {
    fetchOrders();
    }, []);

    const currentOrders = orders.filter((order) => !["delivered", "cancelled"].includes(order.status) )

    const historyOrders = orders.filter((order) => ["delivered", "cancelled"].includes(order.status) )

    const orderItems = orders.flatMap((order)=> order.order_items);

    const handleLogout = async () => {
        if (loggingOut) return;

        setLoggingOut(true);
        setLogoutError("");

        try {
            const { error } = await supabase.auth.signOut();

            if (error) throw error;

            setProfile(null);
            navigate("/", { replace: true });

        } catch (error) {
            console.error("Erreur de déconnexion :", error);
            setLogoutError("Impossible de vous déconnecter.");
        } finally {
            setLoggingOut(false);
        }
    };


    const handleDeleteAccount = async () => {
        if (deletingAccount || deleteConfirmation !== "SUPPRIMER") {
            return;
        }

        setDeletingAccount(true);
        setDeleteMessage("");

        try {
            const { data: { session }, error: sessionError } =
                await supabase.auth.getSession();

            if (sessionError || !session?.access_token) {
                throw new Error("Vous devez être connecté.");
            }

            const apiUrl = import.meta.env.VITE_API_URL;

            if (!apiUrl) {
                throw new Error("Adresse du serveur non configurée.");
            }

            const response = await fetch(
                `${apiUrl.replace(/\/$/, "")}/api/account/delete-request`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.access_token}`
                    },
                    body: JSON.stringify({
                        confirmation: deleteConfirmation
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.error || "Impossible d'enregistrer la demande."
                );
            }

            setDeleteMessage(result.message);
            setShowDeleteConfirm(false);
            setDeleteConfirmation("");

        } catch (error) {
            console.error("Erreur demande suppression :", error);
            setDeleteMessage(error.message);
            setShowDeleteConfirm(false);

        } finally {
            setDeletingAccount(false);
        }
    };

    

    if (loadingOrders) {
        return (
            <div>Chargement de la page en cours...</div>
        )
    }

    return(
        <div className="MyAccount">

            <nav className="MyAccount_liste">
                <ul>                 
                    <li>
                        <button
                            className={`MyAccountButton ${isSelected === "currentOrder"? "active" : ""}`}
                            onClick={()=>setIsSelected("currentOrder")}                    
                        >
                            Commande(s) en cours
                        </button>
                    </li>
                    <li>
                        <button
                            className={`MyAccountButton ${isSelected === "infoClient"? "active" : ""}`}
                            onClick={()=>setIsSelected("infoClient")}   
                        >
                            Informations Client
                        </button>
                    </li>
                     <li>
                        <button
                            className={`MyAccountButton ${isSelected === "historyOrder"? "active" : ""}`}
                            onClick={()=>setIsSelected("historyOrder")}                        
                        >
                            Historique des commandes
                        </button>
                    </li>
                </ul>

                <div className="MyAccount_accountActions">
                    <button
                        type="button"
                        className="MyAccount_logout"
                        onClick={handleLogout}
                        disabled={loggingOut}
                    >
                        {loggingOut ? "Déconnexion..." : "Se déconnecter"}
                    </button>
                    <button
                        type="button"
                        className="MyAccount_delete"
                        onClick={() => {
                            setDeleteConfirmation("");
                            setShowDeleteConfirm(true);
                        }}
                    >
                        Demander la suppression de mon compte
                    </button>
                </div>

                {/* MESSAGE D'ERREUR DÉCONNEXION */}
                {logoutError && (
                    <p className="MyAccount_error" role="alert">
                        {logoutError}
                    </p>
                )}

                {deleteMessage && (
                    <p className="MyAccount_deleteMessage" role="status">
                        {deleteMessage}
                    </p>
                )}
            </nav>
        
            {isSelected === "currentOrder" && (
                <div>
                    <h1>Commande(s) en cours</h1>
                    <CurrentOrderClient
                        orders={currentOrders}
                        orderItems={orderItems}
                        downloadInvoice={downloadInvoice}
                    />
                </div>
            )}

            {isSelected === "infoClient" && (
                <div>
                    <InfoClient
                        profile={profile}
                        setProfile={setProfile}
                    />
                </div>
            )}

            {isSelected === "historyOrder" && (
                <div>
                    <h1>Historique des commandes</h1>
                    <HistoryOrderClient
                        orders={historyOrders}
                        orderItems={orderItems}
                        downloadInvoice={downloadInvoice}
                    />
                </div>
            )}

            {/* CONFIRMATION SUPPRESSION DU COMPTE */}
            {showDeleteConfirm && (
                <div className="MyAccount_modalOverlay">
                    <div
                        className="MyAccount_modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="delete-account-title"
                    >
                        <h2 id="delete-account-title">
                            Supprimer mon compte
                        </h2>

                        <p>
                            Voulez-vous vraiment demander la suppression
                            de votre compte L&F RAZA ?
                        </p>

                        <p>
                            Certaines données de commandes et factures
                            seront conservées lorsque la loi l'impose.
                        </p>

                        <label htmlFor="delete-confirmation">
                            Écrivez SUPPRIMER pour confirmer :
                        </label>

                        <input
                            id="delete-confirmation"
                            type="text"
                            value={deleteConfirmation}
                            onChange={(e) =>
                                setDeleteConfirmation(e.target.value)
                            }
                            autoComplete="off"
                        />

                        <div className="MyAccount_modalActions">
                            <button
                                type="button"
                                onClick={() => {
                                    setShowDeleteConfirm(false);
                                    setDeleteConfirmation("");
                                }}
                                disabled={deletingAccount}
                            >
                                Annuler
                            </button>

                            <button
                                type="button"
                                className="MyAccount_confirmDelete"
                                onClick={handleDeleteAccount}
                                disabled={
                                    deletingAccount ||
                                    deleteConfirmation !== "SUPPRIMER"
                                }
                            >
                                {deletingAccount
                                    ? "Enregistrement..."
                                    : "Envoyer ma demande"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}


export default MyAccount;