import { Link } from "react-router-dom";
import "../../styles/CGUCGV.css";

export default function CGUCGV() {
  return (
    <main className="CGV_page">
      <div className="CGV_container">

        <h1>Conditions Générales d'Utilisation et de Vente</h1>

        <p className="CGV_updated">
          Dernière mise à jour : 12 décembre 2026
        </p>

        <p>
          Les présentes Conditions Générales d'Utilisation (CGU)
          et Conditions Générales de Vente (CGV) encadrent
          l'utilisation du site L&F RAZA et les achats
          effectués sur sa boutique en ligne.
        </p>

        <p>
          Elles s'appliquent aux visiteurs, utilisateurs
          et clients du site, selon les dispositions
          qui les concernent.
        </p>

        {/* =====================================
            PARTIE 1 : CGU
        ===================================== */}

        <h2 className="CGV_partTitle">
          PARTIE 1 — CONDITIONS GÉNÉRALES D'UTILISATION
        </h2>

        <h2>1. Objet des CGU</h2>

        <p>
          Les présentes CGU définissent les modalités
          d'accès et d'utilisation du site L&F RAZA.
        </p>

        <p>
          La consultation du site est libre.
          Certaines fonctionnalités, notamment la création
          d'un compte ou la passation d'une commande,
          nécessitent la communication d'informations
          personnelles.
        </p>

        <h2>2. Présentation du site</h2>

        <p>
          L&F RAZA est une boutique en ligne spécialisée
          dans la vente de produits d'origine malgache,
          notamment la vanille Bourbon de Madagascar,
          les produits alimentaires et les articles
          artisanaux.
        </p>

        <p>
          Les informations légales relatives à l'éditeur
          et à l'hébergement du site sont accessibles
          dans les{" "}
          <Link to="/MentionsLegales">
            mentions légales
          </Link>.
        </p>

        <h2>3. Accès au site</h2>

        <p>
          L&F RAZA s'efforce d'assurer l'accessibilité
          et le bon fonctionnement de son site.
        </p>

        <p>
          Des interruptions temporaires peuvent survenir,
          notamment pour des opérations de maintenance,
          de mise à jour ou en raison d'incidents techniques.
        </p>

        <p>
          L&F RAZA peut faire évoluer les fonctionnalités
          du site, sous réserve du respect des engagements
          contractuels déjà pris envers les clients.
        </p>

        <h2>4. Compte client</h2>

        <p>
          Lorsque cette fonctionnalité est proposée,
          l'utilisateur peut créer un compte personnel
          pour accéder à certains services de la boutique.
        </p>

        <p>
          L'utilisateur s'engage à fournir des informations
          exactes et à les actualiser lorsque cela
          est nécessaire.
        </p>

        <p>
          Il est responsable de la confidentialité
          de ses identifiants de connexion et doit
          informer L&F RAZA en cas d'utilisation
          non autorisée de son compte.
        </p>

        <p>
          L'utilisateur peut demander la suppression
          de son compte en contactant L&F RAZA,
          sous réserve de la conservation des données
          nécessaires au respect des obligations légales.
        </p>

        <h2>5. Utilisation autorisée</h2>

        <p>
          L'utilisateur s'engage à utiliser le site
          conformément à la législation applicable.
        </p>

        <p>
          Sont notamment interdits les tentatives
          d'accès non autorisé aux systèmes informatiques,
          les opérations visant à perturber le site
          et l'utilisation frauduleuse de ses services.
        </p>

        <h2>6. Avis clients</h2>

        <p>
          Lorsque la fonctionnalité est disponible,
          les clients peuvent déposer des avis
          concernant les produits proposés
          par L&F RAZA.
        </p>

        <p>
          Les avis doivent porter sur une expérience
          réelle, être rédigés de bonne foi
          et respecter les droits des tiers.
        </p>

        <p>
          L&F RAZA peut modérer ou refuser la publication
          de contenus injurieux, diffamatoires,
          frauduleux, publicitaires ou manifestement
          illicites.
        </p>

        <p>
          Les modalités de vérification, de publication
          et de classement des avis sont précisées
          à proximité de leur affichage sur le site.
        </p>

        <h2>7. Propriété intellectuelle</h2>

        <p>
          Les textes, photographies, logos, éléments
          graphiques et autres contenus protégés
          du site appartiennent à L&F RAZA
          ou sont utilisés avec l'autorisation
          de leurs titulaires respectifs.
        </p>

        <p>
          Toute reproduction ou exploitation non autorisée
          de ces éléments est interdite, sauf exceptions
          prévues par la législation applicable.
        </p>

        <h2>8. Données personnelles</h2>

        <p>
          L&F RAZA traite certaines données personnelles
          pour assurer le fonctionnement du site,
          la gestion des comptes, des commandes
          et de la relation client.
        </p>

        <p>
          Pour davantage d'informations sur les finalités,
          les destinataires, les durées de conservation
          et vos droits, consultez notre{" "}
          <Link to="/Privacy">
            politique de confidentialité
          </Link>.
        </p>

        <h2>9. Cookies et stockage local</h2>

        <p>
          Le site utilise certaines technologies
          de stockage nécessaires à son fonctionnement,
          notamment pour mémoriser le panier.
        </p>

        <p>
          Pour plus d'informations, consultez notre{" "}
          <Link to="/CookiesPolicy">
            politique de cookies
          </Link>.
        </p>

        <h2>10. Modification des CGU</h2>

        <p>
          L&F RAZA peut modifier les présentes CGU
          pour tenir compte des évolutions du site
          ou de la réglementation.
        </p>

        <p>
          La version applicable est celle mise à
          disposition sur le site lors de la consultation,
          sans préjudice des droits acquis
          par les utilisateurs.
        </p>

        {/* =====================================
            PARTIE 2 : CGV
        ===================================== */}

        <h2 className="CGV_partTitle">
          PARTIE 2 — CONDITIONS GÉNÉRALES DE VENTE
        </h2>

        <h2>11. Identification du vendeur</h2>

        <p>
          Les produits proposés sur le site
          sont commercialisés par :
        </p>

        <ul>
          <li>
            <strong>Nom commercial :</strong> L&F RAZA
          </li>
          <li>
            <strong>Exploitant :</strong> Frédéric RAZAFINDRABE (EI)
          </li>
          <li>
            <strong>Régime :</strong> Micro-entrepreneur
          </li>
          <li>
            <strong>SIRET :</strong> 999 678 907 00018
          </li>
          <li>
            <strong>Siège social :</strong> 32 rue Vauban,
            68000 Colmar, France
          </li>
          <li>
            <strong>Email :</strong> lnf.raza.vanille@gmail.com
          </li>
          <li>
            <strong>Téléphone :</strong> 06 10 27 43 93
          </li>
        </ul>

        <h2>12. Produits</h2>

        <p>
          L&F RAZA propose des produits alimentaires
          et artisanaux d'origine malgache.
        </p>

        <p>
          Les caractéristiques essentielles,
          le conditionnement, le prix et les informations
          utiles à l'utilisation ou à la conservation
          des produits sont présentés sur les fiches
          produits correspondantes.
        </p>

        <p>
          Les photographies sont destinées à présenter
          les produits. Des variations naturelles
          peuvent exister, notamment pour les produits
          artisanaux et les gousses de vanille,
          sans remettre en cause les caractéristiques
          contractuelles annoncées.
        </p>

        <h2>13. Disponibilité</h2>

        <p>
          Les produits sont proposés dans la limite
          des stocks disponibles.
        </p>

        <p>
          En cas d'indisponibilité après la commande,
          L&F RAZA informe le client et propose,
          selon les circonstances, une solution adaptée
          ou le remboursement des sommes versées.
        </p>

        
        <h2>14. Prix</h2>

        <p>
          Les prix des produits sont indiqués en euros.
          TVA non applicable, article 293 B du Code général
          des impôts.
        </p>

        <p>
          Les frais de livraison ne sont pas inclus dans
          le prix des produits. Ils sont indiqués
          séparément dans le panier et avant
          la validation définitive de la commande.
        </p>

        <p>
          Le prix total de la commande, comprenant
          les produits et les éventuels frais de livraison,
          est communiqué au client avant le paiement.
        </p>

        <p>
          L&F RAZA se réserve le droit de modifier
          ses prix à tout moment. Le prix applicable
          est celui confirmé lors de la commande.
        </p>


        <h2>15. Commande</h2>

        <p>
          Le client sélectionne les produits souhaités,
          les ajoute à son panier et renseigne
          les informations nécessaires à la commande.
        </p>

        <p>
          Avant la confirmation définitive,
          le client peut consulter le récapitulatif
          de sa commande, vérifier le prix total
          et corriger ses informations.
        </p>

        <p>
          La commande est validée après acceptation
          des présentes CGV et confirmation
          du paiement.
        </p>

        <p>
          Une confirmation récapitulative est adressée
          au client par courrier électronique
          sur un support durable.
        </p>

        <h2>16. Paiement</h2>

        <p>
          Le règlement des commandes s'effectue
          en ligne par carte bancaire via
          le prestataire de paiement Stripe.
        </p>

        <p>
          Les données complètes des cartes bancaires
          sont traitées par le prestataire de paiement
          et ne sont pas stockées dans la base
          de données de L&F RAZA.
        </p>

        <p>
          La préparation de la commande intervient
          après confirmation du paiement.
        </p>

        
        <h2>17. Livraison</h2>

        <p>
          L&F RAZA propose la livraison de ses produits
          en France métropolitaine, sous réserve
          des restrictions propres à certains produits.
        </p>

        <p>
          Les frais de livraison standard sont de 4,90 €
          pour les commandes éligibles à ce tarif.
          Le montant exact est affiché dans le panier
          avant la validation définitive de la commande.
        </p>

        <p>
          Le délai de livraison estimé est de
          5 à 15 jours ouvrés à compter de la
          confirmation de la commande.
        </p>

        <p>
          Les produits sont livrés à l'adresse indiquée
          par le client lors de sa commande.
          Le client est invité à vérifier l'exactitude
          des informations transmises.
        </p>

        <p>
          En cas de retard de livraison, le consommateur
          dispose des droits prévus par les articles
          L.216-1 et suivants du Code de la consommation,
          notamment la possibilité de résoudre le contrat
          dans les conditions prévues par la loi.
        </p>

        <p>
          En cas de colis endommagé ou de produit manquant,
          le client est invité à contacter L&F RAZA
          à l'adresse lnf.raza.vanille@gmail.com,
          sans préjudice de ses droits légaux.
        </p>

        <p>
          Les produits traiteur, notamment les nems
          et les samoussas, sont proposés en retrait
          sur rendez-vous au domicile de L&F RAZA.
          Une livraison assurée directement par L&F RAZA
          peut être proposée pour les événements,
          après accord préalable sur les modalités
          et les éventuels frais.
          Ces produits ne sont pas expédiés
          par transporteur.
        </p>
        
        <h2>18. Droit de rétractation</h2>

        <p>
          Pour les produits soumis au droit de rétractation,
          le consommateur dispose d'un délai de 14 jours
          à compter de la réception du bien pour se rétracter,
          sans avoir à justifier sa décision.
        </p>

        <p>
          Le client peut exercer ce droit en utilisant notre{" "}
          <Link to="/Retractation">
            formulaire de rétractation en ligne
          </Link>
          , en utilisant le formulaire type présenté
          à la fin des présentes CGV, ou en adressant
          une déclaration dénuée d'ambiguïté à
          l'adresse suivante :{" "}
          <strong>lnf.raza.vanille@gmail.com</strong>.
        </p>

        <p>
          Sauf exception légale, le client doit
          retourner les produits au plus tard
          dans les 14 jours suivant la communication
          de sa décision de se rétracter.
        </p>

        <p>
          Les frais directs de retour sont à la charge
          du client lorsque celui-ci en a été informé
          avant la commande.
        </p>

        <h3>Exceptions au droit de rétractation</h3>

        <p>
          Conformément à l'article L.221-28
          du Code de la consommation,
          le droit de rétractation ne s'applique
          pas notamment aux biens susceptibles
          de se détériorer ou de se périmer rapidement,
          ni aux biens scellés ne pouvant être renvoyés
          pour des raisons de protection de la santé
          ou d'hygiène lorsqu'ils ont été descellés
          après la livraison.
        </p>

        <p>
          Ces exceptions s'appliquent uniquement
          aux produits répondant effectivement
          aux conditions prévues par la loi.
          La seule nature alimentaire d'un produit
          ne suffit pas à exclure automatiquement
          le droit de rétractation.
        </p>


        <h2>19. Remboursement</h2>

        <p>
          En cas de rétractation valable,
          L&F RAZA rembourse les sommes dues
          dans un délai maximal de 14 jours
          suivant la date à laquelle l'entreprise
          est informée de la décision
          de rétractation.
        </p>

        <p>
          Pour une vente de biens, le remboursement
          peut être différé jusqu'à la récupération
          des produits ou jusqu'à la réception
          d'une preuve de leur expédition,
          la première de ces dates étant retenue.
        </p>

        <p>
          Le remboursement comprend les frais
          de livraison standard initiaux,
          dans les conditions prévues par la loi.
        </p>

        <p>
          Il est effectué par le même moyen
          de paiement que celui utilisé
          lors de la commande, sauf accord
          exprès contraire du consommateur
          et sans frais supplémentaires.
        </p>

        
        <h2>20. Garanties légales</h2>

        <p>
          Conformément aux dispositions du Code de la consommation
          et du Code civil, les produits vendus par L&F RAZA
          bénéficient des garanties légales applicables,
          indépendamment de toute garantie commerciale.
        </p>

        <div className="CGV_withdrawal-box">

          <h3>Garantie légale de conformité</h3>

          <p>
            Le consommateur dispose d'un délai de deux ans
            à compter de la délivrance du bien pour obtenir
            la mise en œuvre de la garantie légale de conformité
            en cas d'apparition d'un défaut de conformité.
          </p>

          <p>
            Pendant ce délai, le consommateur n'est tenu
            d'établir que l'existence du défaut de conformité
            et non la date de son apparition, dans les conditions
            prévues par la loi.
          </p>

          <p>
            Le consommateur a droit à la réparation ou
            au remplacement du bien, dans les conditions
            légales, sans frais et sans inconvénient majeur.
          </p>

          <p>
            Lorsque la réparation ou le remplacement est
            impossible, refusé ou ne peut être réalisé
            conformément aux dispositions légales,
            le consommateur peut obtenir une réduction
            du prix ou la résolution du contrat.
          </p>

          <h3>Garantie des vices cachés</h3>

          <p>
            Le consommateur bénéficie également de la
            garantie des vices cachés prévue aux articles
            1641 à 1649 du Code civil.
          </p>

          <p>
            Cette garantie concerne les défauts cachés,
            antérieurs à la vente, qui rendent le produit
            impropre à son usage ou qui diminuent
            significativement cet usage.
          </p>

          <p>
            Le consommateur dispose d'un délai de deux ans
            à compter de la découverte du vice pour agir,
            dans les limites prévues par la loi.
          </p>

          <p>
            Il peut choisir entre la restitution du produit
            contre remboursement du prix ou une réduction
            du prix en conservant le produit.
          </p>

          <h3>Exercice des garanties</h3>

          <p>
            Pour toute demande de mise en œuvre d'une garantie
            légale, le client peut contacter :
          </p>

          <ul>
            <li>
              <strong>Vendeur :</strong> L&F RAZA
            </li>
            <li>
              <strong>Adresse :</strong> 32 rue Vauban,
              68000 Colmar, France
            </li>
            <li>
              <strong>Email :</strong> lnf.raza.vanille@gmail.com
            </li>
            <li>
              <strong>Téléphone :</strong> 06 10 27 43 93
            </li>
          </ul>

          <p>
            Les garanties légales s'appliquent également
            aux produits alimentaires, selon leur nature
            et les conditions prévues par la réglementation.
            Elles ne sont pas supprimées par les éventuelles
            exceptions au droit de rétractation.
          </p>

        </div>


        <h2>21. Réclamations</h2>

        <p>
          Pour toute question relative
          à une commande, un produit,
          une livraison ou un remboursement,
          le client peut contacter L&F RAZA.
        </p>

        <ul>
          <li>Email : lnf.raza.vanille@gmail.com</li>
          <li>Téléphone : 06 10 27 43 93</li>
        </ul>

        <p>
          L&F RAZA s'efforce de répondre
          aux réclamations dans les meilleurs délais.
        </p>

        <h2>22. Responsabilité</h2>

        <p>
          Le client est invité à respecter
          les conditions d'utilisation
          et de conservation indiquées
          pour les produits achetés.
        </p>

        <p>
          L&F RAZA ne saurait être tenue
          responsable des conséquences
          d'une utilisation manifestement
          contraire aux instructions fournies,
          sous réserve des droits et garanties
          impératifs reconnus aux consommateurs.
        </p>

        <h2>23. Données personnelles</h2>

        <p>
          Les données nécessaires à l'exécution
          des commandes sont traitées conformément
          à la réglementation applicable.
        </p>

        <p>
          Pour davantage d'informations,
          consultez notre{" "}
          <Link to="/Privacy">
            politique de confidentialité
          </Link>.
        </p>


        <h2>24. Médiation de la consommation</h2>

        <p>
          Conformément aux dispositions du Code de la consommation
          concernant « le processus de médiation des litiges de la
          consommation », après nous avoir sollicités et à défaut
          de réponse vous satisfaisant, vous avez la possibilité de
          recourir gratuitement à une procédure de médiation de la
          consommation auprès de :
        </p>

        <ul>
          <li>
            <strong>Médiateur :</strong> CM2C
          </li>

          <li>
            <strong>Adresse :</strong>{" "}
            49 rue de Ponthieu, 75 008 PARIS
          </li>

          <li>
            <strong>Téléphone :</strong>{" "}
            01 89 47 00 14
          </li>

          <li>
            <strong>Site internet :</strong>{" "}
            <a
              href="https://www.cm2c.net/declarer-un-litige.php"
              target="_blank"
              rel="noopener noreferrer"
            >
              https://www.cm2c.net/declarer-un-litige.php
            </a>
          </li>

          <li>
            <strong>Email :</strong>{" "}
            <a href="mailto:litiges@cm2c.net">
              litiges@cm2c.net
            </a>
          </li>
        </ul>


        <h2>25. Droit applicable</h2>

        <p>
          Les présentes conditions sont
          soumises au droit français,
          sans préjudice des dispositions
          impératives protégeant
          les consommateurs.
        </p>

        <p>
          En cas de litige, une solution
          amiable sera recherchée en priorité.
          À défaut, les juridictions compétentes
          seront déterminées conformément
          aux règles légales applicables.
        </p>

        {/* =====================================
            FORMULAIRE DE RÉTRACTATION
        ===================================== */}

        <h2 className="CGV_partTitle">
          FORMULAIRE TYPE DE RÉTRACTATION
        </h2>

        <div className="CGV_withdrawal-box">

          <p>
            À compléter et à transmettre uniquement
            si vous souhaitez vous rétracter
            d'un contrat pour lequel ce droit existe.
          </p>

          <p>
            <strong>Destinataire :</strong> L&F RAZA
          </p>

          <p>
            <strong>Adresse :</strong> 32 rue Vauban,
            68000 Colmar, France
          </p>

          <p>
            <strong>Email :</strong>
            {" "}lnf.raza.vanille@gmail.com
          </p>

          <p>
            Je vous notifie par la présente
            ma rétractation du contrat
            portant sur la vente du bien
            suivant :
          </p>

          <ul>
            <li>Produit concerné :</li>
            <li>Numéro de commande :</li>
            <li>Commandé le :</li>
            <li>Reçu le :</li>
            <li>Nom du consommateur :</li>
            <li>Adresse du consommateur :</li>
            <li>Date :</li>
            <li>
              Signature du consommateur
              (uniquement en cas d'envoi sur papier) :
            </li>
          </ul>

        </div>

      </div>
    </main>
  );
}
