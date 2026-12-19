import { useEffect, useRef, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import ReviewValidation from "../Components/ReviewValidation";
import { downloadInvoice } from "../utils/downloadInvoice";
import "../styles/AdminPage.css";

const api = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
// Masquer les sessions Stripe de test, tout en gardant les lignes sans session.
// Les underscores sont échappés pour être traités littéralement par LIKE.
const excludeStripeTests =
    "stripe_session_id.is.null,stripe_session_id.not.like.cs\\_test\\_%";

const fields = [
    "id",
    "created_at",
    "user_id",
    "customer_name",
    "customer_email",
    "customer_phone",
    "total_amount",
    "status",
    "delivery_method",
    "fulfillment_mode",
    "carrier",
    "tracking_number",
    "tracking_url",
    "preparing_at",
    "shipped_at",
    "ready_for_pickup_at",
    "picked_up_at",
    "parcel_delivered_at",
    "delivered_at",
    "customer_email_sent_at",
    "shipping_email_sent_at",
    "pickup_email_sent_at",
    "delivery_email_sent_at",
    "review_email_sent_at",
].join(",");
const labels = {
    pending: "Paiement en attente",
    paid: "À préparer",
    preparing: "En préparation",
    processing: "Ancien statut",
    shipped: "Expédiée",
    ready_for_pickup: "Prête à retirer",
    delivered: "Terminée",
    cancelled: "Annulée",
    refunded: "Remboursée",
};
const modes = { shipping: "Livraison", pickup: "Retrait", mixed: "Livraison + retrait" };
const money = (v) =>
    v == null
        ? "—"
        : Number(v).toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const date = (v) =>
    v
        ? new Date(v).toLocaleString("fr-FR", {
              timeZone: "Europe/Paris",
              dateStyle: "short",
              timeStyle: "short",
          })
        : "—";

function group(order) {
    if (["delivered", "cancelled", "refunded"].includes(order.status)) return "history";
    if (!["shipping", "pickup"].includes(order.delivery_method)) return "check";
    if (order.status === "paid") return "new";
    if (
        !["shipped", "ready_for_pickup", "preparing"].includes(order.status) ||
        !["shipping", "mixed", "pickup"].includes(order.fulfillment_mode) ||
        (order.fulfillment_mode === "pickup") !== (order.delivery_method === "pickup")
    )
        return "check";
    return "active";
}

function safeTracking(value) {
    try {
        const url = new URL(value);
        if (
            url.protocol === "https:" &&
            !url.username &&
            !url.password &&
            !url.port &&
            ["www.laposte.fr", "www.mondialrelay.fr"].includes(url.hostname)
        )
            return url.href;
    } catch {
        /* Ancien suivi absent ou incomplet. */
    }
    return null;
}

// L'identité et les droits sont vérifiés par Express sur chaque écriture.
async function postOrder(id, action, body) {
    const { data, error } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (error || !token) throw new Error("Session expirée. Reconnecte-toi.");
    const res = await fetch(`${api}/api/admin/orders/${id}/${action}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(body),
    });
    const result = await res.json().catch(() => null);
    if (!res.ok) throw new Error(result?.error || `Erreur serveur (${res.status}).`);
    if (!(action === "ship" ? result?.shipped === true : result?.status))
        throw new Error("Réponse inattendue. Vérifie la configuration de VITE_API_URL.");
    return result;
}

// Petites icônes SVG intégrées, sans dépendance supplémentaire.
function Icon({ name }) {
    const paths = {
        refresh: "M20 5v6h-6 M4 19v-6h6 M20 11a8 8 0 0 0-14-4 M4 13a8 8 0 0 0 14 4",
        search: "M16 16l5 5 M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0",
        shipping: "M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5",
        pickup: "M4 8h16l1 13H3L4 8z M8 10V6a4 4 0 0 1 8 0v4",
        mixed: "M3 7h17l-4-4 M21 17H4l4 4",
        down: "M6 9l6 6 6-6",
        up: "M6 15l6-6 6 6",
        check: "M4 12l5 5L20 6",
        arrow: "M4 12h16 M14 6l6 6-6 6",
    };
    return (
        <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d={paths[name]} />
        </svg>
    );
}

// 1. Détail et téléchargement de facture
function Details({ order }) {
    const [lines, setLines] = useState(null);
    const [message, setMessage] = useState("");
    useEffect(() => {
        let current = true;
        async function read() {
            try {
                const { data, error } = await supabase
                    .from("order_items")
                    .select("id,quantity,unit_price,products(name)")
                    .eq("order_id", order.id)
                    .order("id");
                if (error) throw error;
                if (current) setLines(data);
            } catch {
                if (current)
                    setMessage(
                        "Impossible de lire les articles. Referme puis rouvre le détail.",
                    );
            }
        }
        read();
        return () => {
            current = false;
        };
    }, [order.id]);

    const events = [
        ["Préparation", order.preparing_at],
        ["Expédition", order.shipped_at],
        ["Retrait disponible", order.ready_for_pickup_at],
        ["Retrait effectué", order.picked_up_at],
        ["Colis livré", order.parcel_delivered_at],
        ["Commande terminée", order.delivered_at],
    ]
        .filter(([, v]) => v)
        .sort((a, b) => Date.parse(a[1]) - Date.parse(b[1]));
    const emails = [
        ["Commande", order.customer_email_sent_at, true],
        ["Expédition", order.shipping_email_sent_at, order.shipped_at],
        ["Disponibilité", order.pickup_email_sent_at, order.ready_for_pickup_at],
        ["Remise finale", order.delivery_email_sent_at, order.delivered_at],
        ["Demande d’avis", order.review_email_sent_at, order.review_email_sent_at],
    ].filter(([, sent, expected]) => sent || expected);
    return (
        <div className="lf-details">
            <section>
                <h3>Articles et contact</h3>
                {message ? (
                    <p role="alert">{message}</p>
                ) : !lines ? (
                    "Chargement…"
                ) : !lines.length ? (
                    "Aucun article trouvé"
                ) : (
                    lines.map((l) => (
                        <p key={l.id}>
                            {l.quantity} × {l.products?.name || "Produit indisponible"} ·{" "}
                            {money(l.unit_price)} / unité
                        </p>
                    ))
                )}
                <p>
                    {order.customer_email && (
                        <a href={"mailto:" + order.customer_email}>{order.customer_email}</a>
                    )}
                    <br />
                    {order.customer_phone ? (
                        <a href={"tel:" + order.customer_phone.replace(/[^+0-9]/g, "")}>
                            {order.customer_phone}
                        </a>
                    ) : (
                        "Téléphone non renseigné"
                    )}
                </p>
                <small>{order.user_id || "Commande invitée"}</small>
                <p>
                    <button
                        type="button"
                        onClick={async () => {
                            try {
                                await downloadInvoice(order.id);
                            } catch (e) {
                                window.alert(e.message);
                            }
                        }}
                    >
                        Télécharger la facture PDF
                    </button>
                </p>
            </section>
            <section>
                <h3>Historique</h3>
                {events.length
                    ? events.map(([name, v]) => (
                          <p key={name}>
                              {name} · {date(v)}
                          </p>
                      ))
                    : "Aucune remise enregistrée"}
            </section>
            <section>
                <h3>Envois d’emails</h3>
                {emails.map(([name, v]) => (
                    <p key={name}>
                        {name} · {v ? date(v) : "Envoi non confirmé"}
                    </p>
                ))}
            </section>
        </div>
    );
}

// 2. Une commande et ses actions
function Order({ order, run, disabled, busy, feedback }) {
    const [showForm, setShowForm] = useState(false);
    const [open, setOpen] = useState(false);
    const [carrier, setCarrier] = useState("colissimo");
    const [number, setNumber] = useState("");
    const mode = order.fulfillment_mode;
    const parcel = mode === "shipping" || mode === "mixed";
    const pickup = mode === "pickup" || mode === "mixed";
    const kind = group(order);
    const link = safeTracking(order.tracking_url);
    const shipping = parcel && !order.shipped_at && !order.parcel_delivered_at;
    const method = mode || order.delivery_method;
    const prepare = kind === "new";
    const active = kind === "active";
    const status = kind === "check" ? "À vérifier" : labels[order.status] || order.status;
    const send = (text, route, body = {}) => run(order, text, route, body);

    function handleShipping(event) {
        event.preventDefault();
        const trackingNumber = number.replace(/\s+/g, "").toUpperCase();
        if (!trackingNumber) return;
        const name = carrier === "colissimo" ? "Colissimo" : "Mondial Relay";
        send("Expédier avec " + name + " · " + trackingNumber, "ship", {
            carrier,
            trackingNumber,
        });
    }

    return (
        <article className="lf-card" aria-busy={busy}>
            <div className="lf-row">
                <div className="lf-ref">
                    <b>#{order.id}</b>
                    <small>{date(order.created_at)}</small>
                </div>
                <div className="lf-client">
                    <h2>{order.customer_name || order.customer_email || "Client"}</h2>
                    <span>
                        {modes[method] && <Icon name={method} />}
                        {modes[method] || "Mode inconnu"}
                    </span>
                </div>
                <strong className="lf-sum">{money(order.total_amount)}</strong>
                <span className={"lf-badge lf-" + kind}>{status}</span>
                <div className="lf-quick">
                    {prepare && (
                        <button
                            className="lf-primary"
                            disabled={disabled}
                            onClick={() => send("Commencer la préparation", "prepare")}
                        >
                            Préparer <Icon name="arrow" />
                        </button>
                    )}
                    {active && shipping && (
                        <button
                            className="lf-primary"
                            disabled={disabled}
                            aria-expanded={showForm}
                            onClick={() => setShowForm(!showForm)}
                        >
                            {showForm ? "Fermer le suivi" : "Expédier"}
                        </button>
                    )}
                    {active && pickup && !order.ready_for_pickup_at && !order.picked_up_at && (
                        <button
                            disabled={disabled}
                            className={shipping ? "" : "lf-primary"}
                            onClick={() => send("Signaler que le retrait est prêt", "ready")}
                        >
                            Retrait prêt
                        </button>
                    )}
                    {active && parcel && order.shipped_at && !order.parcel_delivered_at && (
                        <button
                            disabled={disabled}
                            onClick={() =>
                                send("Confirmer la livraison du colis", "deliver", {
                                    part: "parcel",
                                })
                            }
                        >
                            Colis livré
                        </button>
                    )}
                    {active && pickup && order.ready_for_pickup_at && !order.picked_up_at && (
                        <button
                            disabled={disabled}
                            onClick={() =>
                                send("Confirmer le retrait", "deliver", { part: "pickup" })
                            }
                        >
                            Retrait effectué
                        </button>
                    )}
                    <button
                        className="lf-toggle"
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpen(!open)}
                    >
                        {open ? "Fermer" : "Détails"} <Icon name={open ? "up" : "down"} />
                    </button>
                </div>
            </div>
            {feedback}
            {open && <Details order={order} />}
            {(order.shipped_at || order.ready_for_pickup_at) && kind !== "history" && (
                <div className="lf-progress">
                    {order.shipped_at && (
                        <span>
                            Colis {order.parcel_delivered_at ? "livré" : "expédié"} ·{" "}
                            {order.carrier} · {order.tracking_number}
                            {link && (
                                <>
                                    {" "}
                                    ·{" "}
                                    <a href={link} target="_blank" rel="noopener noreferrer">
                                        Suivi
                                    </a>
                                </>
                            )}
                        </span>
                    )}
                    {order.ready_for_pickup_at && (
                        <span>
                            Retrait {order.picked_up_at ? "effectué" : "disponible à Colmar"}
                        </span>
                    )}
                </div>
            )}
            {kind === "history" && open && order.shipped_at && (
                <p>
                    {order.carrier} · {order.tracking_number}{" "}
                    {link && (
                        <a href={link} target="_blank" rel="noopener noreferrer">
                            Suivi
                        </a>
                    )}
                </p>
            )}
            {kind === "check" && (
                <p>
                    Statut : {labels[order.status] || order.status}. Vérifie le paiement et le
                    mode de livraison.
                </p>
            )}
            {active && shipping && showForm && (
                <div className="lf-actions">
                    <form onSubmit={handleShipping}>
                        <label>
                            Transporteur
                            <select
                                value={carrier}
                                disabled={disabled}
                                onChange={(e) => setCarrier(e.target.value)}
                            >
                                <option value="colissimo">Colissimo</option>
                                <option value="mondial_relay">Mondial Relay</option>
                            </select>
                        </label>
                        <label>
                            Numéro de suivi
                            <input
                                required
                                maxLength={80}
                                value={number}
                                disabled={disabled}
                                onChange={(e) => setNumber(e.target.value)}
                            />
                        </label>
                        <button className="lf-primary" disabled={disabled || !number.trim()}>
                            Confirmer l’expédition
                        </button>
                    </form>
                    <small>
                        Valide après la remise du colis au transporteur. Le client recevra le
                        lien de suivi par email.
                    </small>
                </div>
            )}
            {busy && <p role="status">Enregistrement…</p>}
        </article>
    );
}

// 3. Page principale : états, lecture, actions, filtres et affichage
function AdminPage() {
    const [sort, setSort] = useState("recent");
    const [method, setMethod] = useState("all");
    const [updated, setUpdated] = useState(null);
    const [limit, setLimit] = useState(12);
    const [orders, setOrders] = useState([]);
    const [incidents, setIncidents] = useState([]);
    const [incidentError, setIncidentError] = useState(false);
    const [filter, setFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(true);
    const [blocked, setBlocked] = useState(false);
    const [busy, setBusy] = useState(null);
    const [notice, setNotice] = useState("");
    const lock = useRef(false);
    const version = useRef(0);

    async function load() {
        const v = ++version.current;
        setLoading(true);
        try {
            const rows = [];
            while (true) {
                const { data, error } = await supabase
                    .from("orders")
                    .select(fields)
                    .or(excludeStripeTests)
                    .order("id", { ascending: false })
                    .range(rows.length, rows.length + 199);
                if (error) throw error;
                rows.push(...data);
                if (data.length < 200) break;
            }
            if (v !== version.current) return;
            setOrders(rows);
            setUpdated(
                new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
            );
            setBlocked(false);
            try {
                const { data, error } = await supabase
                    .from("order_processing_incidents")
                    .select("id,stripe_session_id,error_message,attempts,created_at,status")
                    .or(excludeStripeTests)
                    .eq("status", "open")
                    .order("created_at", { ascending: false });
                if (error) throw error;
                if (v === version.current) {
                    setIncidents(data);
                    setIncidentError(false);
                }
            } catch {
                if (v === version.current) setIncidentError(true);
            }
        } catch {
            if (v === version.current) setBlocked(true);
        } finally {
            if (v === version.current) setLoading(false);
        }
    }
    useEffect(() => {
        load();
        return () => {
            version.current++;
        };
    }, []);

    async function run(order, label, action, body) {
        if (lock.current || loading || blocked) return;
        if (
            !window.confirm(
                `Commande n°${order.id} · ${order.customer_name || order.customer_email}\n${label} ?`,
            )
        )
            return;
        lock.current = true;
        setBusy(order.id);
        setNotice("");
        try {
            const result = await postOrder(order.id, action, body);
            const msg =
                result.email === "sent"
                    ? "Envoi accepté par Brevo."
                    : result.email === "unconfirmed"
                      ? "Envoi non confirmé. Vérifie Brevo avant toute relance."
                      : "";
            const summary = result.alreadyShipped
                ? "Expédition déjà enregistrée"
                : action === "ship"
                  ? "Expédition enregistrée"
                  : result.status === "delivered"
                    ? "Commande terminée"
                    : action === "deliver"
                      ? "Remise partielle enregistrée"
                      : labels[result.status] || "Modification enregistrée";
            setNotice(`N° ${order.id} · ${summary}. ${msg}`);
        } catch (e) {
            setNotice(`N° ${order.id} · ${e.message} Vérifie le statut avant de réessayer.`);
        } finally {
            await load();
            setBusy(null);
            lock.current = false;
        }
    }

    const tabs = [
        ["all", "Toutes"],
        ["new", "À préparer"],
        ["active", "En cours"],
        ["check", "À vérifier"],
        ["history", "Historique"],
    ];
    const normalize = (value) =>
        String(value ?? "")
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/\s+/g, "");
    const query = normalize(search).replace(/^#/, "");
    const matches = orders.filter((order) => {
        const delivery = order.fulfillment_mode || order.delivery_method;
        if (method !== "all" && delivery !== method) return false;
        return [
            order.id,
            order.customer_name,
            order.customer_email,
            order.customer_phone,
            order.tracking_number,
        ].some((value) => normalize(value).includes(query));
    });
    const selected = matches.filter((order) => filter === "all" || group(order) === filter);
    selected.sort(
        (a, b) =>
            (sort === "recent" ? -1 : 1) *
            (Date.parse(a.created_at) - Date.parse(b.created_at)),
    );
    const visible = selected.slice(0, limit);
    function resetFilters() {
        setSearch("");
        setMethod("all");
        setFilter("all");
        setLimit(12);
    }
    const disabled = loading || blocked || busy !== null;

    const noticeOrder = visible.find((order) => notice.startsWith(`N° ${order.id} ·`));
    const feedback = notice && (
        <div className="lf-notice" role="status">
            {notice}
            <button
                type="button"
                onClick={() => setNotice("")}
                aria-label="Masquer le message"
            >
                ×
            </button>
        </div>
    );

    return (
        <div className="AdminPage">
            <div className="lf-admin">
                <div className="lf-top">
                    <div>
                        <small>L&amp;F RAZA &nbsp; / &nbsp; Administration</small>
                        <h1>Commandes</h1>
                    </div>
                    <div className="lf-sync">
                        {updated && <small>Mis à jour à {updated}</small>}
                        <button
                            type="button"
                            aria-label="Actualiser"
                            disabled={loading || busy !== null}
                            onClick={load}
                        >
                            <Icon name="refresh" />
                            <span>Actualiser</span>
                        </button>
                    </div>
                </div>
                {incidentError ? (
                    <p role="alert">Lecture des incidents impossible.</p>
                ) : (
                    <details className="lf-incidents" open={incidents.length > 0}>
                        <summary>Incidents de paiement ({incidents.length})</summary>
                        {!incidents.length && <p>Aucun incident ouvert.</p>}
                        {incidents.map((i) => (
                            <article key={i.id}>
                                <b>
                                    {date(i.created_at)} · {i.attempts} tentative(s) · À
                                    traiter
                                </b>
                                <p>{i.error_message}</p>
                                <small>{i.stripe_session_id}</small>
                            </article>
                        ))}
                    </details>
                )}
                <div className="lf-tools">
                    <div className="lf-search">
                        <Icon name="search" />
                        <input
                            type="search"
                            aria-label="Rechercher une commande"
                            placeholder="N°, nom, email, téléphone ou suivi"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setLimit(12);
                            }}
                        />
                    </div>
                    <select
                        aria-label="Mode de remise"
                        value={method}
                        onChange={(e) => {
                            setMethod(e.target.value);
                            setLimit(12);
                        }}
                    >
                        <option value="all">Tous les modes</option>
                        <option value="shipping">Livraison</option>
                        <option value="pickup">Retrait</option>
                        <option value="mixed">Mixte</option>
                    </select>
                    <select
                        aria-label="Ordre de tri"
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            setLimit(12);
                        }}
                    >
                        <option value="recent">Plus récentes</option>
                        <option value="old">Plus anciennes</option>
                    </select>
                </div>
                <div className="lf-tabs" role="group" aria-label="Filtrer les commandes">
                    {tabs.map(([value, name]) => (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={filter === value}
                            onClick={() => {
                                setFilter(value);
                                setLimit(12);
                            }}
                        >
                            {name}{" "}
                            <span>
                                {value === "all"
                                    ? matches.length
                                    : matches.filter((order) => group(order) === value).length}
                            </span>
                        </button>
                    ))}
                </div>
                {(search || method !== "all" || filter !== "all") && (
                    <button className="lf-reset" onClick={resetFilters}>
                        Effacer les filtres
                    </button>
                )}
                {!noticeOrder && feedback}
                {blocked && (
                    <p role="alert">
                        Lecture des commandes impossible. Actions bloquées jusqu’à
                        actualisation.
                    </p>
                )}
                {loading && <p>Actualisation…</p>}
                {!loading && !blocked && !visible.length && (
                    <p>Aucune commande pour cette sélection.</p>
                )}
                {visible.length > 0 && (
                    <div className="lf-head lf-row" aria-hidden="true">
                        <span>Commande</span>
                        <span>Client et remise</span>
                        <span>Montant</span>
                        <span>Statut</span>
                        <span>Actions</span>
                    </div>
                )}
                {visible.map((order) => (
                    <Order
                        key={order.id}
                        order={order}
                        run={run}
                        disabled={disabled}
                        busy={busy === order.id}
                        feedback={noticeOrder === order ? feedback : null}
                    />
                ))}
                {selected.length > limit && (
                    <button className="lf-more" onClick={() => setLimit(limit + 12)}>
                        Afficher la suite ({selected.length - limit})
                    </button>
                )}
            </div>
            <section className="ReviewValidation">
                <ReviewValidation />
            </section>
        </div>
    );
}

export default AdminPage;
