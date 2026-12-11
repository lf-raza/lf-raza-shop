import "../../styles/MentionsLegales.css";
import { Link } from "react-router-dom";

export default function MentionsLegales() {
  return (
    <section className="mentions-page">
      <div className="mentions-container">
        <h1>Mentions légales</h1>

        <p className="mentions-intro">
          Conformément aux dispositions légales en vigueur, vous trouverez
          ci-dessous les informations relatives à l’éditeur du site L&F RAZA.
        </p>

        <div className="mentions-block">
          <h2>1. Éditeur du site</h2>

          <p>
            Le présent site est édité par :
          </p>
       
          <ul>
            <li>
              <strong>Nom commercial :</strong> L&F RAZA
            </li>
            <li>
              <strong>Entrepreneur individuel :</strong>
              {" "}Frédéric RAZAFINDRABE (EI)
            </li>
            <li>
              <strong>Régime :</strong> Micro-entrepreneur
            </li>
            <li>
              <strong>Immatriculation :</strong>
              {" "}RNE : 999 678 907
                   RCS : Colmar 999 678 907
                   SIRET : 999 678 907 00018
            </li>
            <li>
              <strong>Siège social :</strong>
              {" "}32 rue Vauban, 68000 Colmar, France
            </li>
            <li>
              <strong>Email :</strong> lnf.raza.vanille@gmail.com
            </li>
            <li>
              <strong>Téléphone :</strong> 06 10 27 43 93
            </li>
          </ul>

        </div>

        <div className="mentions-block">
          <h2>2. Directeur de la publication</h2>

          <p>
            Le directeur de la publication est : RAZAFINDRABE Frédéric
          </p>
        </div>

        <div className="mentions-block">
          <h2>3. Hébergement du site</h2>

          <p>
            Le site est hébergé par :
          </p>

          <ul>
            <li><strong>Hébergeur :</strong> Vercel Inc.</li>
            <li><strong>Adresse :</strong> 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis</li>
            <li><strong>Téléphone :</strong> +1 559 288 7060</li>
            <li><strong>Site internet :</strong>{" "}
              <a
                href="https://vercel.com"
                target="_blank"
                rel="noopener noreferrer"
              >
                https://vercel.com
              </a>
            </li>
          </ul>
        </div>

        <div className="mentions-block">
          <h2>4. Activité</h2>

          <p>
            L&F RAZA est une boutique en ligne
            spécialisée dans la vente de produits
            d'origine malgache, notamment la vanille
            Bourbon de Madagascar, les produits
            artisanaux et les spécialités alimentaires.
          </p>
        </div>

        <div className="mentions-block">
          <h2>5. Propriété intellectuelle</h2>

          <p>
            L’ensemble du contenu présent sur le site L&F RAZA, notamment les
            textes, images, photographies, logos, éléments graphiques, structure
            et design, est protégé par le droit de la propriété intellectuelle.
          </p>

          <p>
            Toute reproduction, représentation, modification, publication ou
            adaptation, totale ou partielle, des éléments du site est interdite
            sans autorisation écrite préalable de L&F RAZA.
          </p>
        </div>

        <div className="mentions-block">
          <h2>6. Données personnelles</h2>

          <p>
            L&F RAZA traite certaines données personnelles
            dans le cadre de la gestion des commandes,
            des paiements, des livraisons,
            des comptes clients et de la relation client.
          </p>

          <p>
            Pour connaître les finalités des traitements,
            les durées de conservation, les destinataires
            des données et les modalités d'exercice
            de vos droits, consultez notre{" "}
            <Link to="/Privacy">
              politique de confidentialité
            </Link>.
          </p>
        </div>

        <div className="mentions-block">
          <h2>7. Cookies</h2>

          <p>
            Le site utilise des technologies de stockage
            nécessaires à certaines fonctionnalités,
            notamment la mémorisation du panier.
          </p>

          <p>
            Pour en savoir davantage sur les technologies
            utilisées et leur gestion, consultez notre{" "}
            <Link to="/CookiesPolicy">
              politique de cookies
            </Link>.
          </p>
        </div>
        
        <div className="mentions-block">
          <h2>8. Responsabilité</h2>

          <p>
            L&F RAZA s'efforce d'assurer l'exactitude
            et la mise à jour des informations
            diffusées sur son site internet.
          </p>

          <p>
            Des erreurs, omissions ou interruptions
            temporaires du service peuvent néanmoins
            survenir.
          </p>

          <p>
            L&F RAZA ne saurait être tenue responsable
            des conséquences résultant d'une utilisation
            du site contraire à sa destination,
            sous réserve des dispositions légales
            impératives applicables.
          </p>
        </div>

        <div className="mentions-block">
          <h2>9. Contact</h2>

          <p>
            Pour toute question concernant le site ou les présentes mentions
            légales, vous pouvez nous contacter à l’adresse suivante :
          </p>

          <p>
            <strong>lnf.raza.vanille@gmail.com</strong>
          </p>
        </div>
        
        <div className="mentions-block">
          <h2>10. Médiation de la consommation</h2>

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
              <strong>Téléphone :</strong> 01 89 47 00 14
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
        </div>


      </div>
    </section>
  );
}