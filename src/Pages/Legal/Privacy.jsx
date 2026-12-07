
import { Link } from "react-router-dom";
import "../../styles/Privacy.css";

export default function Privacy() {
  return (
    <section className="privacy-page">
      <div className="privacy-container">

        <h1>Politique de confidentialité</h1>

        <p className="privacy-intro">
          La présente politique de confidentialité explique
          comment L&F RAZA collecte, utilise, conserve
          et protège les données personnelles des utilisateurs
          de son site internet, conformément au Règlement
          général sur la protection des données (RGPD).
        </p>

        {/* =====================================
            1. RESPONSABLE DU TRAITEMENT
        ===================================== */}

        <div className="privacy-block">
          <h2>1. Responsable du traitement</h2>

          <p>
            Le responsable du traitement des données
            personnelles est :
          </p>

          <ul>
            <li>
              <strong>Nom commercial :</strong> L&F RAZA
            </li>
            <li>
              <strong>Responsable :</strong>
              {" "}Frédéric RAZAFINDRABE
            </li>
            <li>
              <strong>Statut :</strong>
              {" "}Entrepreneur individuel (EI),
              régime micro-entrepreneur
            </li>
            <li>
              <strong>SIRET :</strong>
              {" "}999 678 907 00018
            </li>
            <li>
              <strong>Adresse :</strong>
              {" "}32 rue Vauban, 68000 Colmar, France
            </li>
            <li>
              <strong>Email :</strong>
              {" "}lnf.raza.vanille@gmail.com
            </li>
          </ul>
        </div>

        {/* =====================================
            2. DONNÉES COLLECTÉES
        ===================================== */}

        <div className="privacy-block">
          <h2>2. Données collectées</h2>

          <p>
            Dans le cadre de l'utilisation du site,
            L&F RAZA est susceptible de collecter
            les données personnelles suivantes :
          </p>

          <ul>
            <li>Nom et prénom</li>
            <li>Adresse email</li>
            <li>Numéro de téléphone</li>
            <li>Adresse de facturation et de livraison</li>
            <li>
              Informations relatives aux commandes,
              aux livraisons et aux paiements
            </li>
            <li>
              Informations nécessaires à la création
              et à la gestion du compte client
            </li>
            <li>
              Avis et commentaires déposés
              sur les produits
            </li>
            <li>
              Messages transmis via le formulaire
              de contact
            </li>
            <li>
              Informations communiquées lors
              d'une demande de rétractation,
              de remboursement ou d'une réclamation
            </li>
            <li>
              Données techniques nécessaires
              au fonctionnement et à la sécurité du site
            </li>
          </ul>

          <p>
            Les données demandées sont limitées
            aux informations nécessaires aux finalités
            concernées. Certaines sont indispensables
            pour traiter une commande ou répondre
            à une demande.
          </p>
        </div>

        {/* =====================================
            3. UTILISATION DES DONNÉES
        ===================================== */}

        <div className="privacy-block">
          <h2>3. Utilisation des données</h2>

          <p>
            Les données personnelles sont utilisées
            pour les finalités suivantes :
          </p>

          <ul>
            <li>Traiter et suivre les commandes</li>
            <li>Organiser la livraison des produits</li>
            <li>Gérer les paiements et remboursements</li>
            <li>Gérer les comptes clients</li>
            <li>
              Répondre aux demandes envoyées
              via le formulaire de contact
            </li>
            <li>
              Traiter et modérer les avis clients
            </li>
            <li>
              Gérer les rétractations et réclamations
            </li>
            <li>
              Envoyer les confirmations de commande
              et les informations nécessaires
              à la relation commerciale
            </li>
            <li>
              Envoyer des communications commerciales
              dans les conditions autorisées par la loi
            </li>
            <li>
              Assurer la sécurité et le bon
              fonctionnement du site
            </li>
            <li>
              Respecter les obligations légales,
              fiscales et comptables
            </li>
          </ul>
        </div>

        {/* =====================================
            4. PAIEMENT SÉCURISÉ
        ===================================== */}

        <div className="privacy-block">
          <h2>4. Paiement sécurisé</h2>

          <p>
            Les paiements effectués sur le site
            sont traités par le prestataire
            de paiement sécurisé Stripe.
          </p>

          <p>
            Les informations complètes des cartes
            bancaires sont traitées directement
            par Stripe et ne sont pas stockées
            dans la base de données de L&F RAZA.
          </p>

          <p>
            L&F RAZA conserve les informations
            nécessaires au suivi des transactions,
            notamment les références de paiement,
            les montants et les statuts des commandes.
          </p>
        </div>

        {/* =====================================
            5. BASES LÉGALES
        ===================================== */}

        <div className="privacy-block">
          <h2>5. Bases légales des traitements</h2>

          <p>
            Les données personnelles sont traitées
            selon les bases légales suivantes :
          </p>

          <ul>
            <li>
              <strong>Exécution du contrat :</strong>
              {" "}gestion des commandes, paiements,
              livraisons et services associés.
            </li>

            <li>
              <strong>Obligations légales :</strong>
              {" "}conservation des documents comptables,
              facturation et respect des obligations
              réglementaires.
            </li>

            <li>
              <strong>Consentement :</strong>
              {" "}envoi de communications commerciales
              et utilisation de technologies nécessitant
              un consentement, lorsqu'il est requis.
            </li>

            <li>
              <strong>Intérêt légitime :</strong>
              {" "}sécurité du site, prévention
              des utilisations frauduleuses
              et certaines opérations de relation client,
              dans le respect des droits des personnes.
            </li>
          </ul>

          <p>
            Les traitements liés aux réclamations
            et demandes de rétractation peuvent également
            être nécessaires au respect des obligations
            légales applicables à L&F RAZA.
          </p>
        </div>

        {/* =====================================
            6. CONSERVATION
        ===================================== */}

        
        <div className="privacy-block">
          <h2>6. Conservation des données</h2>

          <p>
            L&F RAZA conserve les données personnelles
            uniquement pendant la durée nécessaire
            aux finalités pour lesquelles elles
            ont été collectées, conformément
            à la réglementation applicable.
          </p>

          <ul>
            <li>
              <strong>Commandes et facturation :</strong>
              {" "}les pièces justificatives comptables,
              notamment les factures, sont conservées
              pendant 10 ans à compter de la clôture
              de l'exercice concerné.
            </li>

            <li>
              <strong>Comptes clients :</strong>
              {" "}les données sont conservées pendant
              la durée d'utilisation du compte.
              Les comptes inactifs font l'objet
              d'un réexamen après 2 ans d'inactivité,
              en vue de leur suppression ou archivage
              lorsque cela est approprié.
            </li>

            <li>
              <strong>Prospection commerciale :</strong>
              {" "}les données utilisées à cette fin
              sont conservées pendant la relation commerciale,
              puis au maximum 3 ans après sa fin.
              Pour les prospects non clients,
              le délai est de 3 ans après la collecte
              ou le dernier contact émanant du prospect.
            </li>

            <li>
              <strong>Demandes de contact :</strong>
              {" "}les données sont conservées pendant
              la durée nécessaire au traitement
              de la demande, puis supprimées,
              sauf nécessité justifiée de conservation.
            </li>

            <li>
              <strong>Avis clients :</strong>
              {" "}les données sont conservées
              pendant la durée de publication de l'avis,
              puis supprimées ou anonymisées
              lorsqu'elles ne sont plus nécessaires.
            </li>

            <li>
              <strong>Demandes de rétractation :</strong>
              {" "}les informations sont conservées
              pendant le traitement de la demande,
              puis archivées lorsque cela est nécessaire
              à la gestion d'un éventuel litige,
              dans les limites légales applicables.
            </li>
          </ul>

          <p>
            À l'issue de leur durée de conservation,
            les données sont supprimées, anonymisées
            ou archivées lorsque leur conservation
            demeure légalement justifiée.
          </p>
        </div>


        {/* =====================================
            7. DESTINATAIRES
        ===================================== */}

        <div className="privacy-block">
          <h2>7. Destinataires des données</h2>

          <p>
            Les données personnelles sont accessibles
            aux personnes habilitées de L&F RAZA
            et, dans la mesure nécessaire,
            aux prestataires participant
            au fonctionnement de la boutique.
          </p>

          <ul>
            <li>
              <strong>Stripe :</strong>
              {" "}traitement des paiements.
            </li>

            <li>
              <strong>Supabase :</strong>
              {" "}hébergement de la base de données
              et gestion des comptes clients.
            </li>

            <li>
              <strong>Vercel :</strong>
              {" "}hébergement du site internet.
            </li>

            <li>
              <strong>Google / Gmail :</strong>
              {" "}gestion et envoi des courriers
              électroniques.
            </li>

            <li>
              <strong>Transporteurs :</strong>
              {" "}acheminement des commandes
              vers les destinataires.
            </li>
          </ul>

          <p>
            Seules les données nécessaires à chaque
            prestation sont communiquées
            aux destinataires concernés.
          </p>

          <p>
            Les données personnelles ne sont
            pas revendues à des tiers.
          </p>

          <h3>Transferts de données hors de l'Union européenne</h3>

          <p>
            Certains prestataires de L&F RAZA peuvent être amenés
            à traiter des données personnelles en dehors de
            l'Espace économique européen (EEE).
          </p>

          <p>
            Lorsque de tels transferts ont lieu, ils sont encadrés
            par les mécanismes de protection prévus par le RGPD,
            notamment les décisions d'adéquation ou les clauses
            contractuelles types de la Commission européenne,
            selon les garanties applicables à chaque prestataire.
          </p>

        </div>

        {/* =====================================
            8. DROITS DES UTILISATEURS
        ===================================== */}

        <div className="privacy-block">
          <h2>8. Droits des utilisateurs</h2>

          <p>
            Conformément au RGPD, les utilisateurs
            disposent, selon les conditions applicables,
            des droits suivants :
          </p>

          <ul>
            <li>Droit d'accès aux données personnelles</li>
            <li>Droit de rectification des données</li>
            <li>Droit à l'effacement</li>
            <li>Droit d'opposition à certains traitements</li>
            <li>Droit à la limitation du traitement</li>
            <li>Droit à la portabilité des données</li>
            <li>
              Droit de retirer leur consentement
              lorsque le traitement repose
              sur cette base légale
            </li>
          </ul>

          <p>
            Pour exercer ces droits, l'utilisateur
            peut contacter L&F RAZA à l'adresse :
            {" "}
            <strong>lnf.raza.vanille@gmail.com</strong>.
          </p>

          <p>
            L&F RAZA répond aux demandes
            dans les délais prévus par la réglementation,
            en principe dans un délai d'un mois.
          </p>

          <p>
            Certains droits peuvent faire l'objet
            de limitations prévues par la loi,
            notamment lorsque des données doivent
            être conservées pour satisfaire
            à des obligations légales.
          </p>

          <p>
            L'utilisateur peut également introduire
            une réclamation auprès de la Commission
            nationale de l'informatique et des libertés
            (CNIL) sur le site{" "}
            <a
              href="https://www.cnil.fr"
              target="_blank"
              rel="noopener noreferrer"
            >
              www.cnil.fr
            </a>.
          </p>
        </div>

        {/* =====================================
            9. COMMUNICATIONS PAR EMAIL
        ===================================== */}

        
        <div className="privacy-block">
          <h2>9. Communications par email</h2>

          <p>
            L&F RAZA utilise les adresses email de ses clients
            pour transmettre les informations nécessaires
            au suivi de leurs commandes, notamment
            les confirmations de paiement, les informations
            relatives aux livraisons et les réponses
            aux demandes du service client.
          </p>

          <p>
            Des emails peuvent également être envoyés
            après une commande afin de recueillir
            l'avis du client sur les produits achetés.
          </p>

          <p>
            À ce jour, L&F RAZA ne propose pas
            de newsletter ni d'inscription
            à des communications commerciales régulières.
          </p>

          <p>
            Si ce service est mis en place ultérieurement,
            la présente politique de confidentialité
            sera actualisée et les règles applicables
            aux communications commerciales seront respectées.
          </p>
        </div>


        {/* =====================================
            10. COOKIES
        ===================================== */}

        <div className="privacy-block">
          <h2>10. Cookies et stockage local</h2>

          <p>
            Le site utilise certaines technologies
            de stockage nécessaires à son fonctionnement,
            notamment pour mémoriser
            les produits ajoutés au panier.
          </p>

          <p>
            Lorsque des cookies ou traceurs
            nécessitant un consentement sont utilisés,
            l'utilisateur est informé et peut
            exprimer son choix conformément
            à la réglementation applicable.
          </p>

          <p>
            Pour davantage d'informations,
            consultez notre{" "}
            <Link to="/CookiesPolicy">
              politique de cookies
            </Link>.
          </p>
        </div>

        {/* =====================================
            11. SÉCURITÉ
        ===================================== */}

        <div className="privacy-block">
          <h2>11. Sécurité des données</h2>

          <p>
            L&F RAZA met en œuvre des mesures
            techniques et organisationnelles adaptées
            afin de protéger les données personnelles
            contre la perte, l'accès non autorisé,
            la divulgation, la modification
            ou la destruction illicite.
          </p>

          <p>
            L'accès aux données est limité
            aux personnes et prestataires
            qui en ont besoin dans le cadre
            de leurs missions.
          </p>
        </div>

        {/* =====================================
            12. MODIFICATIONS
        ===================================== */}

        <div className="privacy-block">
          <h2>12. Modification de la politique</h2>

          <p>
            L&F RAZA peut modifier la présente
            politique de confidentialité
            afin de tenir compte des évolutions
            du site, de ses activités
            ou de la réglementation.
          </p>

          <p>
            La version actualisée sera publiée
            sur cette page.
          </p>
        </div>

        {/* =====================================
            13. CONTACT
        ===================================== */}

        <div className="privacy-block">
          <h2>13. Contact</h2>

          <p>
            Pour toute question concernant
            cette politique de confidentialité
            ou le traitement des données personnelles,
            vous pouvez contacter L&F RAZA
            à l'adresse suivante :
          </p>

          <p>
            <strong>lnf.raza.vanille@gmail.com</strong>
          </p>
        </div>

      </div>
    </section>
  );
}
