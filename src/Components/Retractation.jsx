
import { useState } from "react";
import "../styles/Retractation.css";

export default function Retractation() {
  const [form, setForm] = useState({
    orderId: "",
    name: "",
    email: "",
    products: "",
  });

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Mise à jour des champs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Passage à la confirmation
  const handleContinue = (e) => {
    e.preventDefault();
    setError("");
    setStep(2);
  };

  // Envoi définitif de la demande
  const handleSubmit = async () => {
    if (loading) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/retractation`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Erreur lors de l'envoi."
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err.message || "Une erreur est survenue."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="Retractation_page">
      <div className="Retractation_container">
        <h1>Demande de rétractation</h1>

        <p className="Retractation_intro">
          Vous souhaitez vous rétracter d'une commande
          effectuée sur L&F RAZA ?
          Remplissez le formulaire ci-dessous.
          Aucun motif n'est nécessaire.
        </p>

        {success ? (
          <section className="Retractation_box">
            <h2>Demande transmise</h2>

            <p>
              Votre déclaration de rétractation
              a bien été transmise à L&F RAZA.
            </p>

            <p>
              Un accusé de réception vous sera
              envoyé à l'adresse email indiquée.
            </p>
          </section>
        ) : (
          <section className="Retractation_box">

            {step === 1 ? (
              <>
                <h2>Informations de la commande</h2>

                <form onSubmit={handleContinue}>

                  <label htmlFor="orderId">
                    Numéro de commande
                  </label>
                  <input
                    id="orderId"
                    name="orderId"
                    type="text"
                    value={form.orderId}
                    onChange={handleChange}
                    required
                    maxLength={100}
                    placeholder="Numéro de commande"
                  />

                  <label htmlFor="name">
                    Nom et prénom
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={150}
                    autoComplete="name"
                  />

                  <label htmlFor="email">
                    Adresse email
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={handleChange}
                    required
                    maxLength={254}
                    autoComplete="email"
                  />

                  <label htmlFor="products">
                    Produit(s) concerné(s)
                  </label>
                  <textarea
                    id="products"
                    name="products"
                    value={form.products}
                    onChange={handleChange}
                    rows={4}
                    maxLength={1000}
                    placeholder="Indiquez les produits concernés ou écrivez : commande entière"
                    required
                  />

                  <button type="submit">
                    Continuer
                  </button>

                </form>
              </>
            ) : (
              <>
                <h2>Confirmer votre rétractation</h2>

                <p>
                  Vérifiez les informations ci-dessous
                  avant de transmettre votre déclaration.
                </p>

                <div className="Retractation_summary">
                  <p>
                    <strong>Commande :</strong>{" "}
                    {form.orderId}
                  </p>
                  <p>
                    <strong>Nom :</strong>{" "}
                    {form.name}
                  </p>
                  <p>
                    <strong>Email :</strong>{" "}
                    {form.email}
                  </p>
                  <p>
                    <strong>Produits :</strong>{" "}
                    {form.products}
                  </p>
                </div>

                <p>
                  Je confirme ma décision de me rétracter
                  de l'achat des produits indiqués.
                </p>

                <div className="Retractation_actions">
                  <button
                    type="button"
                    className="Retractation_back"
                    onClick={() => setStep(1)}
                    disabled={loading}
                  >
                    Modifier
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading
                      ? "Envoi en cours..."
                      : "Confirmer la rétractation"}
                  </button>
                </div>
              </>
            )}

            {error && (
              <p className="Retractation_error" role="alert">
                {error}
              </p>
            )}

          </section>
        )}
      </div>
    </main>
  );
}
