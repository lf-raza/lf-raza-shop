

// Envoi transactionnel via API Brevo (sans Nodemailer).
const ADMIN_EMAIL = "lnf.raza.vanille@gmail.com";

const SITE_URL = (
  process.env.SITE_URL || ""
).replace(/\/$/, "");

// Adresse expéditrice préalablement vérifiée dans Brevo.
const SENDER_EMAIL = process.env.BREVO_SENDER_EMAIL;
const FROM = `"L&F RAZA" <${SENDER_EMAIL}>`;

// Compatibilité avec les fonctions existantes :
// on conserve transporter.sendMail et tous les modèles HTML.
const transporter = {
  async sendMail({ from, to, subject, html, replyTo, attachments = [] }) {
    const apiKey = process.env.BREVO_API_KEY;
    if (!apiKey || !SENDER_EMAIL) {
      throw new Error("BREVO_API_KEY ou BREVO_SENDER_EMAIL manquant");
    }

    if (from !== FROM) {
      throw new Error("Expéditeur inattendu pour l'envoi Brevo");
    }

    const body = {
      sender: { name: "L&F RAZA", email: SENDER_EMAIL },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    };

    if (replyTo) {
      body.replyTo = { email: replyTo };
    }

    if (attachments.length) {
      body.attachment = attachments.map(({ filename, content }) => ({
        name: filename,
        content: Buffer.from(content).toString("base64"),
      }));
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(20000),
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(`Brevo HTTP ${response.status}: ${details.slice(0, 500)}`);
    }

    return response.json();
  },
};

// ==========================================
// FONCTIONS COMMUNES
// ==========================================

// Éviter que les données des clients
// soient interprétées comme du HTML.
const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const display = (value) =>
  value === null || value === undefined || value === ""
    ? "Non renseigné"
    : escapeHtml(value);

const formatPrice = (amountCents, currency = "EUR") => {
  const amount = Number(amountCents);

  if (!Number.isFinite(amount)) {
    return "Montant indisponible";
  }

  try {
    return new Intl.NumberFormat("fr-FR", {
      style: "currency",
      currency: String(currency || "EUR").toUpperCase(),
    }).format(amount / 100);
  } catch {
    return `${(amount / 100).toFixed(2)} €`;
  }
};

const formatDate = (date) => {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Date indisponible";
  }

  return parsed.toLocaleString("fr-FR", {
    timeZone: "Europe/Paris",
    dateStyle: "long",
    timeStyle: "short",
  });
};

// Une ligne d'informations
const emailRow = (label, value) => `
  <tr>
    <td style="
      padding:10px 0;
      color:#795341;
      font-size:14px;
      vertical-align:top;
      border-bottom:1px solid #e6d6c5;
    ">
      ${escapeHtml(label)}
    </td>

    <td style="
      padding:10px 0;
      color:#5a3528;
      font-size:14px;
      font-weight:bold;
      text-align:right;
      vertical-align:top;
      border-bottom:1px solid #e6d6c5;
      overflow-wrap:anywhere;
    ">
      ${display(value)}
    </td>
  </tr>
`;

// Tableau récapitulatif
const emailDetails = (rows) => `
  <table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    width="100%"
    style="border-collapse:collapse;"
  >
    ${rows.map(([label, value]) =>
      emailRow(label, value)
    ).join("")}
  </table>
`;

// Bouton réutilisable
const emailButton = (label, url) => `
  <table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    style="margin:26px auto;"
  >
    <tr>
      <td
        align="center"
        bgcolor="#74402d"
        style="border-radius:9px;"
      >
        <a
          href="${escapeHtml(url)}"
          style="
            display:inline-block;
            padding:15px 24px;
            color:#fffaf3;
            font-size:15px;
            font-weight:bold;
            text-decoration:none;
          "
        >
          ${escapeHtml(label)}
        </a>
      </td>
    </tr>
  </table>
`;

// Modèle commun à tous les emails
const emailTemplate = ({ title, content, subtitle }) => `
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>

<body style="
  margin:0;
  padding:24px 12px;
  background-color:#e9e0d5;
  font-family:Arial,Helvetica,sans-serif;
">

  <table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    width="100%"
    style="border-collapse:collapse;"
  >
    <tr>
      <td align="center">

        <table
          role="presentation"
          cellpadding="0"
          cellspacing="0"
          width="100%"
          style="
            max-width:600px;
            border-collapse:collapse;
            background-color:#fffaf3;
          "
        >

          <!-- EN-TÊTE -->
          <tr>
            <td
              align="center"
              style="
                padding:30px 20px;
                background-color:#74402d;
              "
            >
              <div style="
                color:#fffaf3;
                font-size:30px;
                font-weight:bold;
                letter-spacing:2px;
              ">
                L&F RAZA
              </div>

              <div style="
                margin-top:10px;
                color:#f2e1cf;
                font-size:13px;
                line-height:1.6;
              ">
                Vanille Bourbon · Saveurs de Madagascar
              </div>
            </td>
          </tr>

          <!-- CONTENU -->
          <tr>
            <td style="
              padding:36px 30px;
              color:#5a3528;
              font-size:15px;
              line-height:1.8;
            ">

              <h1 style="
                margin:0 0 24px;
                color:#74402d;
                font-size:25px;
                line-height:1.3;
              ">
                ${escapeHtml(title)}
              </h1>

              ${content}

              ${
                subtitle
                  ? `<p style="
                      margin:25px 0 0;
                      color:#795341;
                      font-size:13px;
                    ">
                      ${escapeHtml(subtitle)}
                    </p>`
                  : ""
              }

            </td>
          </tr>

          <!-- PIED DE PAGE -->
          <tr>
            <td
              align="center"
              style="
                padding:25px 20px;
                background-color:#f3e7d8;
                border-top:1px solid #dec7ae;
              "
            >
              <p style="
                margin:0 0 8px;
                color:#74402d;
                font-size:14px;
                font-weight:bold;
              ">
                L&F RAZA
              </p>

              <p style="
                margin:0 0 8px;
                color:#795341;
                font-size:12px;
              ">
                Colmar, France
              </p>

              <a
                href="mailto:${ADMIN_EMAIL}"
                style="
                  color:#74402d;
                  font-size:12px;
                  text-decoration:underline;
                "
              >
                ${ADMIN_EMAIL}
              </a>

              <p style="
                margin:14px 0 0;
                color:#795341;
                font-size:11px;
              ">
                Merci de votre confiance.
              </p>
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

// ==========================================
// 1. CONFIRMATION COMMANDE CLIENT
// ==========================================

export const sendOrderEmail = async (session, invoice) => {
  const email = session.customer_details?.email;

  if (!email) {
    throw new Error("Email client manquant.");
  }

  
const customerName = session.customer_details?.name;
const safeCustomerName = customerName
  ? escapeHtml(customerName)
  : null;

const content = `
  <p>
    Bonjour${safeCustomerName ? ` ${safeCustomerName}` : ""},
  </p>

  <p>
    Merci pour votre commande chez
    <strong>L&amp;F RAZA</strong> !
  </p>

  <p>
    Nous avons bien reçu votre paiement.
    Notre équipe va maintenant préparer votre
    commande avec le plus grand soin.
  </p>

  <div style="
    padding:20px;
    margin:24px 0;
    background-color:#f3e7d8;
    border-radius:10px;
  ">

    <h2 style="
      margin:0 0 16px;
      font-size:18px;
      color:#74402d;
    ">
      Récapitulatif de votre commande
    </h2>

    ${emailDetails([
      ["Référence de facture", invoice.invoice_number],
      ["Statut du paiement", "Confirmé"],
      ["Total payé", formatPrice(
        session.amount_total,
        session.currency
      )],
    ])}
  </div>

  <h2 style="
    color:#74402d;
    font-size:18px;
  ">
    Et maintenant ?
  </h2>

  <p>
    Nous préparons votre commande.
    Les informations concernant son expédition
    ou son retrait vous seront communiquées
    selon le mode choisi lors de votre achat.
  </p>

  <div style="
    padding:18px;
    margin:24px 0;
    background-color:#f3e7d8;
    border-left:4px solid #74402d;
    border-radius:8px;
  ">
    <p style="margin:0 0 8px; font-weight:bold;">
      Votre facture est jointe
    </p>

    <p style="margin:0;">
      Retrouvez votre facture au format PDF
      en pièce jointe de cet email.
      Conservez-la pour vos archives.
    </p>
  </div>

  <p>
    Si votre commande contient des nems
    ou des samoussas, nous vous contacterons
    pour organiser leur retrait sur rendez-vous.
  </p>

  <p>
    Une question concernant votre commande ?
    Écrivez-nous à
    <a href="mailto:lnf.raza.vanille@gmail.com"
       style="color:#74402d;">
      lnf.raza.vanille@gmail.com
    </a>.
  </p>

  <p>
    À très bientôt,<br>
    <strong>L'équipe L&amp;F RAZA</strong>
  </p>
`;


  if (!invoice?.pdfBuffer || !invoice?.invoice_number) {
    throw new Error("Facture PDF manquante pour l'email client");
  }

  await transporter.sendMail({
    from: FROM,
    to: email,
    subject: "Votre commande est confirmée - L&F RAZA",
    html: emailTemplate({
      title: "Merci pour votre commande !",
      content,
      subtitle: "Conservez cet email pour votre suivi.",
    }),
    attachments: [
    {
        filename: `${invoice.invoice_number}.pdf`,
        content: invoice.pdfBuffer,
        contentType: "application/pdf"
    }
    ]
  });
};

// ==========================================
// 2. NOUVELLE COMMANDE - ADMIN
// ==========================================

export const sendAdminOrderEmail = async (session) => {
  const content = `
    <p>
      Une nouvelle commande vient d'être payée
      sur la boutique L&F RAZA.
    </p>

    <div style="
      padding:20px;
      margin:24px 0;
      background-color:#f3e7d8;
      border-radius:10px;
    ">

      <h2 style="
        margin:0 0 16px;
        color:#74402d;
        font-size:18px;
      ">
        Paiement
      </h2>

      ${emailDetails([
        ["Session Stripe", session.id],
        ["Statut", session.payment_status],
        ["Montant", formatPrice(
          session.amount_total,
          session.currency
        )],
      ])}

      <h2 style="
        margin:28px 0 16px;
        color:#74402d;
        font-size:18px;
      ">
        Client
      </h2>

      ${emailDetails([
        ["Nom", session.customer_details?.name],
        ["Email", session.customer_details?.email],
      ])}

    </div>

    <p>
      Consulte le tableau de bord
      pour préparer et suivre la commande.
    </p>
  `;

  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `Nouvelle commande L&F RAZA - ${session.id}`,
    html: emailTemplate({
      title: "Nouvelle commande reçue",
      content,
    }),
  });
};

// ==========================================
// 3. FORMULAIRE DE CONTACT - ADMIN
// ==========================================

export const contactFormEmail = async (formData) => {
  const {
    name,
    email,
    message,
  } = formData;

  const content = `
    <p>
      Un nouveau message a été envoyé
      depuis le formulaire de contact.
    </p>

    <div style="
      padding:20px;
      margin:24px 0;
      background-color:#f3e7d8;
      border-radius:10px;
    ">

      ${emailDetails([
        ["Nom", name],
        ["Email", email],
      ])}

    </div>

    <h2 style="
      color:#74402d;
      font-size:18px;
    ">
      Message
    </h2>

    <div style="
      padding:18px;
      background-color:#f3e7d8;
      border-radius:10px;
      color:#5a3528;
      white-space:pre-wrap;
      overflow-wrap:anywhere;
    ">${display(message)}</div>
  `;

  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    replyTo: email || undefined,
    subject: "Nouveau message de contact - L&F RAZA",
    html: emailTemplate({
      title: "Nouveau message de contact",
      content,
    }),
  });
};

// ==========================================
// 4. NOUVELLE INSCRIPTION - ADMIN
// ==========================================

export const signUpFormEmail = async (member) => {
  const content = `
    <p>
      Un nouveau membre vient de s'inscrire
      sur L&F RAZA.
    </p>

    <div style="
      padding:20px;
      margin:24px 0;
      background-color:#f3e7d8;
      border-radius:10px;
    ">

      ${emailDetails([
        ["Prénom", member?.firstname],
        ["Nom", member?.lastname],
        ["Email", member?.email],
      ])}

    </div>

    <p>
      Cette notification est destinée
      à l'administration de L&F RAZA.
    </p>
  `;

  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: "Nouvelle inscription - L&F RAZA",
    html: emailTemplate({
      title: "Un nouveau membre s'est inscrit",
      content,
    }),
  });
};

// ==========================================
// 5. EMAIL DE BIENVENUE - CLIENT
// ==========================================

export const welcomeCustomerEmail = async (member) => {
  const content = `
    <p>Bonjour ${escapeHtml(member.firstname)},</p>

    <p>
      Bienvenue chez <strong>L&F RAZA</strong> !
    </p>

    <p>
      Nous sommes ravis de vous accueillir
      dans notre boutique dédiée à la vanille
      et aux saveurs de Madagascar.
    </p>

    <p>
      Votre compte est désormais confirmé.
      Vous pouvez vous connecter pour découvrir
      nos produits et passer vos commandes.
    </p>

    <p>
      À très bientôt,<br>
      <strong>L'équipe L&F RAZA</strong>
    </p>
  `;

  await transporter.sendMail({
    from: FROM,
    to: member.email,
    subject: "Bienvenue chez L&F RAZA !",
    html: emailTemplate({
      title: "Bienvenue chez L&F RAZA",
      content,
    }),
  });
};

// ==========================================
// 6. DEMANDE D'AVIS CLIENT
// ==========================================

export const sendReviewEmail = async (order) => {
  if (!order?.email) {
    throw new Error("Email client manquant pour l'avis.");
  }

  if (!order?.review_token || !SITE_URL) {
    throw new Error(
      "Token d'avis ou SITE_URL manquant."
    );
  }

  const reviewUrl =
    `${SITE_URL}/review/${encodeURIComponent(
      order.review_token
    )}`;

  const content = `
    <p>Bonjour,</p>

    <p>
      Merci encore d'avoir choisi L&F RAZA !
    </p>

    <p>
      Nous espérons que votre commande
      vous a apporté entière satisfaction.
    </p>

    <p>
      Votre avis nous aiderait beaucoup
      à faire connaître nos produits
      et à améliorer notre boutique.
    </p>

    ${emailButton("Donner mon avis", reviewUrl)}

    <p>
      Cela ne prend que quelques instants.
      Merci pour votre soutien !
    </p>

    <p>
      À bientôt,<br />
      <strong>L'équipe L&F RAZA</strong>
    </p>
  `;

  await transporter.sendMail({
    from: FROM,
    to: order.email,
    subject: "Votre avis compte pour nous - L&F RAZA",
    html: emailTemplate({
      title: "Votre avis nous intéresse !",
      content,
    }),
  });
};

// ==========================================
// 7. RÉTRACTATION
// ==========================================

export const sendRetractationEmail = async (retractation) => {
  const {
    id,
    created_at,
    order_reference,
    customer_name,
    customer_email,
    products,
  } = retractation;

  const receivedAt = formatDate(created_at);

  // EMAIL CLIENT

  const clientContent = `
    <p>
      Bonjour ${display(customer_name)},
    </p>

    <p>
      Nous vous confirmons avoir reçu
      votre déclaration de rétractation.
    </p>

    <div style="
      padding:20px;
      margin:24px 0;
      background-color:#f3e7d8;
      border-radius:10px;
    ">

      <h2 style="
        margin:0 0 16px;
        color:#74402d;
        font-size:18px;
      ">
        Récapitulatif de votre demande
      </h2>

      ${emailDetails([
        ["Référence de la demande", id],
        ["Date de réception", receivedAt],
        ["Commande", order_reference],
        ["Produits concernés", products],
      ])}

    </div>

    <p>
      Votre déclaration a bien été enregistrée.
      Nous examinerons votre demande
      conformément aux dispositions légales
      applicables.
    </p>

    <p>
      Cet accusé de réception confirme
      la réception de votre déclaration.
      Il ne constitue pas une confirmation
      de remboursement.
    </p>

    <p>
      Cordialement,<br />
      <strong>L'équipe L&F RAZA</strong>
    </p>
  `;

  // EMAIL ADMIN

  const adminContent = `
    <p>
      Une nouvelle déclaration
      de rétractation a été reçue.
    </p>

    <div style="
      padding:20px;
      margin:24px 0;
      background-color:#f3e7d8;
      border-radius:10px;
    ">

      ${emailDetails([
        ["Référence", id],
        ["Date", receivedAt],
        ["Commande", order_reference],
        ["Client", customer_name],
        ["Email", customer_email],
        ["Produits", products],
      ])}

    </div>

    <p>
      Consulte la table
      <strong>retractations</strong>
      dans Supabase pour examiner
      et traiter cette déclaration.
    </p>
  `;

  await transporter.sendMail({
    from: FROM,
    to: customer_email,
    subject: "Accusé de réception de votre rétractation - L&F RAZA",
    html: emailTemplate({
      title: "Votre déclaration a été reçue",
      content: clientContent,
    }),
  });

  await transporter.sendMail({
    from: FROM,
    to: ADMIN_EMAIL,
    subject: `Nouvelle rétractation - ${order_reference}`,
    html: emailTemplate({
      title: "Nouvelle demande de rétractation",
      content: adminContent,
    }),
  });
};





// ==========================================
// EXPÉDITION ET RETRAIT
// ==========================================
// Appeler ces fonctions via sendEmailOnce dans le service de commandes.
// order provient de Supabase. Le serveur détermine le mode à partir des
// articles et du choix de livraison enregistré au moment du paiement.
// mode : "shipping", "pickup" ou "mixed". Ne pas le déduire du prix.

const fulfillmentRecipient = (order) => {
  const email = order?.customer_email?.trim();
  if (!email || !/^[^\s@]+@[^\s@]+$/.test(email) ||
      !/^[1-9]\d*$/.test(String(order?.id))) {
    throw new Error("Destinataire ou identifiant de commande invalide.");
  }
  const name = order.customer_name?.trim();
  return {
    email,
    greeting: name ? "Bonjour " + escapeHtml(name) + "," : "Bonjour,",
  };
};

// Liste de domaines exacts, séparés par des virgules, sans https://.
// Exemple de configuration pour La Poste : TRACKING_ALLOWED_HOSTS=www.laposte.fr
const checkedTrackingUrl = (value) => {
  const hosts = (process.env.TRACKING_ALLOWED_HOSTS || "")
    .toLowerCase().split(",").map(host => host.trim()).filter(Boolean);
  if (!hosts.length) throw new Error("TRACKING_ALLOWED_HOSTS manquant.");
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Lien de suivi invalide.");
  }
  if (url.protocol !== "https:" || url.username || url.password ||
      url.port || !hosts.includes(url.hostname)) {
    throw new Error("Lien de suivi non autorisé.");
  }
  return url.href;
};

export const sendShippingEmail = async (order, mode) => {
  const { email, greeting } = fulfillmentRecipient(order);
  if (!["shipping", "mixed"].includes(mode) || !order.shipped_at ||
      order.delivered_at || order.shipping_email_sent_at) {
    throw new Error("Envoi du mail d’expédition non applicable.");
  }
  const carrier = order.carrier?.trim();
  const number = order.tracking_number?.trim();
  if (!carrier || !number) throw new Error("Transporteur ou numéro de suivi manquant.");
  const url = checkedTrackingUrl(order.tracking_url);
  const content = `
    <p>${greeting}</p>
    <p>Nous avons remis votre colis à ${escapeHtml(carrier)}.</p>
    ${mode === "mixed" ? `<p><strong>Retrait à Colmar</strong><br>
      Vos produits traiteur ne sont pas dans ce colis.
      Leur retrait se fait séparément, sur rendez-vous.</p>` : ""}
    <div style="padding:18px;margin:22px 0;background-color:#f3e7d8;border-radius:10px;">
      ${emailDetails([
        ["Commande", "N° " + order.id],
        ["Transporteur", carrier],
        ["Numéro de suivi", number],
      ])}
    </div>
    ${emailButton("Suivre mon colis", url)}
    <p>Le suivi peut mettre quelques heures à apparaître.
    Si le bouton ne fonctionne pas, saisissez le numéro de suivi sur le site du transporteur.</p>
    <p>Merci pour votre confiance !<br><strong>L’équipe L&amp;F RAZA</strong></p>
  `;
  return transporter.sendMail({
    from: FROM, to: email, replyTo: ADMIN_EMAIL,
    subject: `Votre colis a été expédié – Commande n°${order.id} – L&F RAZA`,
    html: emailTemplate({ title: "Votre colis est en route", content }),
  });
};

export const sendPickupEmail = async (order, mode) => {
  const { email, greeting } = fulfillmentRecipient(order);
  if (!["pickup", "mixed"].includes(mode) || !order.ready_for_pickup_at ||
      order.delivered_at || order.pickup_email_sent_at) {
    throw new Error("Envoi du mail de retrait non applicable.");
  }
  const title = mode === "mixed"
    ? "Vos produits traiteur sont prêts à retirer"
    : "Votre commande est prête à retirer";
  const content = `
    <p>${greeting}</p>
    <p>${mode === "mixed" ? "Les produits traiteur de votre commande n°" + order.id +
      " sont prêts. Les articles expédiés font l’objet d’un suivi séparé."
      : "Votre commande n°" + order.id + " est prête."}</p>
    <p>Le retrait se fait <strong>sur rendez-vous à Colmar</strong>.
      Si vous n’avez pas encore choisi de créneau, répondez à cet email
      en indiquant vos disponibilités. Nous vous confirmerons le lieu et l’heure.</p>
    <p>À bientôt,<br><strong>L’équipe L&amp;F RAZA</strong></p>
  `;
  return transporter.sendMail({
    from: FROM, to: email, replyTo: ADMIN_EMAIL,
    subject: `${title} – Commande n°${order.id} – L&F RAZA`,
    html: emailTemplate({ title, content }),
  });
};

// ==========================================
// MAIL DE CONFIRMATION DE LIVRAISON
// ==========================================

export async function sendDeliveryEmail(order, mode) {

    const { email, greeting } =
        fulfillmentRecipient(order);

    if (
        !["pickup", "shipping", "mixed"].includes(mode) ||
        order.status !== "delivered" ||
        !order.delivered_at ||
        order.delivery_email_sent_at ||
        (mode !== "pickup" && !order.parcel_delivered_at) ||
        (mode !== "shipping" && !order.picked_up_at)
    ) {
        throw new Error(
            "Confirmation de remise impossible."
        );
    }

    const title =
        mode === "pickup"
            ? "Retrait confirmé"
            : mode === "mixed"
                ? "Livraison et retrait confirmés"
                : "Livraison confirmée";

    const message =
        mode === "pickup"
            ? "Nous confirmons le retrait de votre commande à Colmar."
            : mode === "mixed"
                ? "Votre colis a été livré et vos produits traiteur ont été retirés à Colmar."
                : "Votre colis a été livré.";

    return transporter.sendMail({
        from: FROM,
        to: email,
        replyTo: ADMIN_EMAIL,

        subject: `${title} – Commande n°${order.id} – L&F RAZA`,

        html: emailTemplate({
            title,

            content: `
                <p>${greeting}</p>

                <p>Commande n°${order.id}</p>

                <p>${message}</p>

                <p>
                    Si vous constatez un problème,
                    répondez directement à cet email.
                </p>

                <p>
                    Merci pour votre confiance !<br>
                    L’équipe L&amp;F RAZA
                </p>
            `
        })
    });
}
