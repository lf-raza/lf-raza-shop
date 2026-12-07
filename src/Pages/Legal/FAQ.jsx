
import { Link } from "react-router-dom";
import "../../styles/FAQ.css";

export default function FAQ() {
  return (
    <section className="faq-page">
      <div className="faq-container">

        <h1>FAQ</h1>

        <p className="faq-intro">
          Retrouvez ici les réponses aux questions
          les plus fréquentes concernant nos produits,
          les commandes, le paiement, la livraison
          et les retours.
        </p>

        {/* =====================================
            1. PRODUITS
        ===================================== */}

        <div className="faq-block">
          <h2>Produits</h2>

          <div className="faq-item">
            <h3>D'où vient votre vanille ?</h3>

            <p>
              Notre vanille est issue de Madagascar,
              reconnue pour la qualité de sa vanille
              Bourbon et ses arômes naturellement riches.
            </p>
          </div>

          <div className="faq-item">
            <h3>Comment conserver les gousses de vanille ?</h3>

            <p>
              Les gousses doivent être conservées
              à l'abri de la lumière, de la chaleur
              excessive et de l'air.
              Il est préférable de les garder
              dans leur emballage d'origine
              ou dans un contenant hermétique.
            </p>
          </div>

          <div className="faq-item">
            <h3>
              Est-il normal que les gousses soient
              souples et légèrement humides ?
            </h3>

            <p>
              Oui, une bonne gousse de vanille
              est généralement souple, charnue
              et légèrement grasse au toucher.
              Cela témoigne souvent d'un bon
              taux d'humidité et d'une bonne
              qualité aromatique.
            </p>
          </div>

          <div className="faq-item">
            <h3>Proposez-vous des spécialités malgaches ?</h3>

            <p>
              Oui ! L&F RAZA propose également
              des spécialités traiteur,
              notamment des nems et des samoussas.
            </p>

            <p>
              Ces produits sont disponibles
              en retrait sur rendez-vous
              à notre domicile.
              Pour les événements, une livraison
              assurée par nos soins peut être
              organisée sur demande préalable.
            </p>
          </div>
        </div>

        {/* =====================================
            2. COMMANDES
        ===================================== */}

        <div className="faq-block">
          <h2>Commande</h2>

          <div className="faq-item">
            <h3>Comment passer commande ?</h3>

            <p>
              Il suffit de sélectionner les produits
              souhaités, de les ajouter au panier,
              de choisir le mode de livraison
              ou de retrait proposé, puis
              de procéder au paiement.
            </p>
          </div>

          <div className="faq-item">
            <h3>Puis-je modifier ma commande après paiement ?</h3>

            <p>
              Si votre commande n'a pas encore
              été préparée ou expédiée,
              vous pouvez nous contacter rapidement
              par email afin de vérifier
              si une modification est possible.
            </p>
          </div>

          <div className="faq-item">
            <h3>Comment savoir si ma commande est confirmée ?</h3>

            <p>
              Après validation de votre paiement,
              vous êtes redirigé vers une page
              de confirmation.
            </p>

            <p>
              Un email de confirmation
              vous est également envoyé
              à l'adresse renseignée
              lors de votre commande.
            </p>
          </div>
        </div>

        {/* =====================================
            3. PAIEMENT
        ===================================== */}

        <div className="faq-block">
          <h2>Paiement</h2>

          <div className="faq-item">
            <h3>Quels moyens de paiement acceptez-vous ?</h3>

            <p>
              Le paiement s'effectue en ligne
              par carte bancaire via Stripe,
              notre prestataire de paiement sécurisé.
            </p>
          </div>

          <div className="faq-item">
            <h3>
              Mes informations bancaires
              sont-elles stockées sur votre site ?
            </h3>

            <p>
              Non. Les informations complètes
              des cartes bancaires sont traitées
              directement par Stripe.
              L&F RAZA ne les stocke pas
              dans sa base de données.
            </p>
          </div>
        </div>

        {/* =====================================
            4. LIVRAISON ET RETRAIT
        ===================================== */}

        <div className="faq-block">
          <h2>Livraison et retrait</h2>

          <div className="faq-item">
            <h3>Où livrez-vous ?</h3>

            <p>
              Les produits éligibles à l'expédition,
              notamment la vanille et les articles
              artisanaux, sont livrés en France
              métropolitaine.
            </p>

            <p>
              Pour les autres destinations,
              vous pouvez nous contacter
              avant de passer commande.
            </p>
          </div>

          <div className="faq-item">
            <h3>Quels sont les délais de livraison ?</h3>

            <p>
              Les commandes sont généralement
              préparées sous 1 à 3 jours ouvrés
              après validation du paiement.
            </p>

            <p>
              Après expédition, la livraison
              intervient généralement sous
              2 à 5 jours ouvrés,
              selon le transporteur.
            </p>

            <p>
              Le délai applicable à votre commande
              est communiqué avant sa validation.
            </p>
          </div>

          <div className="faq-item">
            <h3>Comment récupérer les nems et samoussas ?</h3>

            <p>
              Les nems et samoussas sont proposés
              en retrait à notre domicile,
              sur rendez-vous.
            </p>

            <p>
              L'adresse et les modalités
              de retrait sont communiquées
              lors de la confirmation
              de la commande.
            </p>

            <p>
              Pour les événements, une livraison
              directement assurée par L&F RAZA
              peut être organisée sur demande,
              après accord sur les modalités.
            </p>

            <p>
              Ces produits ne sont pas expédiés
              par transporteur.
            </p>
          </div>

          <div className="faq-item">
            <h3>Que faire si mon colis est abîmé ?</h3>

            <p>
              Contactez-nous rapidement par email
              en indiquant votre numéro de commande
              et, si possible, en joignant
              des photographies du colis
              et des produits concernés.
            </p>

            <p>
              Vous conservez vos droits légaux
              en cas de produit endommagé
              ou non conforme.
            </p>
          </div>

          <div className="faq-item">
            <h3>Où consulter les conditions de livraison ?</h3>

            <p>
              Retrouvez les informations
              détaillées concernant les zones,
              les délais et les modalités
              de livraison sur notre{" "}
              <Link to="/Livraison">
                page Livraison
              </Link>.
            </p>
          </div>
        </div>

        {/* =====================================
            5. RETOURS ET REMBOURSEMENTS
        ===================================== */}

        <div className="faq-block">
          <h2>Retours et remboursements</h2>

          <div className="faq-item">
            <h3>Puis-je retourner un produit ?</h3>

            <p>
              Pour les produits concernés,
              vous disposez en principe
              d'un délai de 14 jours
              après leur réception
              pour exercer votre droit
              de rétractation.
            </p>

            <p>
              Certaines exceptions légales
              peuvent s'appliquer,
              notamment aux produits susceptibles
              de se détériorer rapidement
              ou à certains produits scellés
              descellés après livraison.
            </p>

            <p>
              Pour connaître les conditions
              applicables, consultez nos{" "}
              <Link to="/CGUCGV">
                Conditions Générales de Vente
              </Link>.
            </p>
          </div>

          <div className="faq-item">
            <h3>Comment exercer mon droit de rétractation ?</h3>

            <p>
              Vous pouvez transmettre
              votre déclaration directement
              depuis notre{" "}
              <Link to="/retractation">
                formulaire de rétractation en ligne
              </Link>.
            </p>

            <p>
              Votre demande sera enregistrée
              et un accusé de réception
              vous sera adressé par email.
            </p>
          </div>

          <div className="faq-item">
            <h3>Comment demander un remboursement ?</h3>

            <p>
              Pour toute demande concernant
              un remboursement, un produit
              endommagé ou une erreur
              de commande, contactez-nous
              à l'adresse{" "}
              <strong>
                lnf.raza.vanille@gmail.com
              </strong>
              {" "}en indiquant
              votre numéro de commande.
            </p>

            <p>
              Votre demande sera examinée
              conformément à vos droits
              et à nos Conditions Générales
              de Vente.
            </p>
          </div>
        </div>

        {/* =====================================
            6. CONTACT
        ===================================== */}

        <div className="faq-contact">
          <h2>Vous ne trouvez pas votre réponse ?</h2>

          <p>
            Pour toute autre question,
            contactez-nous par email.
            Nous vous répondrons
            dès que possible.
          </p>

          <p>
            <strong>
              lnf.raza.vanille@gmail.com
            </strong>
          </p>
        </div>

      </div>
    </section>
  );
}
