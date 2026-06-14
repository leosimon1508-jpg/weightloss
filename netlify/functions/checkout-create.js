const Stripe = require("stripe");

// Build the email HTML body
function buildEmailHtml(downloadUrl, language, amount = "50,00 €") {
  if (language === "en") {
    return `
      <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e1e1e9;border-radius:12px;background-color:#fbfbf9;color:#1a1a1a;">
        <h1 style="font-size:24px;font-weight:900;letter-spacing:-1px;text-transform:uppercase;margin-bottom:4px;color:#059669;">CoreShift.</h1>
        <p style="font-size:14px;text-transform:uppercase;font-weight:700;color:#9ca3af;margin:0 0 20px 0;">Payment Confirmation & Digital Delivery</p>
        <p style="font-size:16px;line-height:1.5;margin-bottom:24px;">
          Hello,<br><br>
          Thank you for purchasing our <strong>Practical Guide: Weight Loss &amp; Intermittent Fasting</strong>. Your payment of <strong>€50.00</strong> was processed successfully via Stripe.
        </p>
        <div style="background-color:#ffffff;padding:24px;border:1px solid #e5e7eb;border-radius:8px;text-align:center;margin-bottom:24px;">
          <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Your Unique Download Link</h2>
          <p style="font-size:13px;color:#4b5563;margin:0 0 16px 0;">This manual includes comprehensive nutrition guidance, daily templates, meal schedules, and goal tracker pages.</p>
          <a href="${downloadUrl}" style="display:inline-block;background-color:#1a1a1a;color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:6px;font-weight:700;font-size:14px;">Download Guide PDF</a>
        </div>
        <p style="font-size:12px;color:#6b7280;line-height:1.4;">
          If you have any questions, simply reply to this email.<br><br>
          © 2026 CoreShift Dynamics Inc. All Rights Reserved.
        </p>
      </div>`;
  }
  return `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e1e1e9;border-radius:12px;background-color:#fbfbf9;color:#1a1a1a;">
      <h1 style="font-size:24px;font-weight:900;letter-spacing:-1px;text-transform:uppercase;margin-bottom:4px;color:#059669;">CoreShift.</h1>
      <p style="font-size:14px;text-transform:uppercase;font-weight:700;color:#9ca3af;margin:0 0 20px 0;">Confirmation de paiement &amp; Guide numérique</p>
      <p style="font-size:16px;line-height:1.5;margin-bottom:24px;">
        Bonjour,<br><br>
        Merci d'avoir acheté notre <strong>Guide pratique : Perte de poids et jeûne intermittent</strong>. Votre paiement de <strong>50,00 €</strong> a été traité avec succès via Stripe.
      </p>
      <div style="background-color:#ffffff;padding:24px;border:1px solid #e5e7eb;border-radius:8px;text-align:center;margin-bottom:24px;">
        <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Votre lien de téléchargement unique</h2>
        <p style="font-size:13px;color:#4b5563;margin:0 0 16px 0;">Ce guide comporte des explications, le programme étape par étape, des exemples de menus et des calculateurs d'objectifs.</p>
        <a href="${downloadUrl}" style="display:inline-block;background-color:#1a1a1a;color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:6px;font-weight:700;font-size:14px;">Télécharger le Guide en PDF</a>
      </div>
      <p style="font-size:12px;color:#6b7280;line-height:1.4;">
        Si vous avez des questions, répondez simplement à cet email.<br><br>
        © 2026 CoreShift Dynamics Inc. Tous droits réservés.
      </p>
    </div>`;
}

// Send email via Mailjet
async function sendMailjet(to, subject, html, lang) {
  const pubKey = process.env.MJ_APIKEY_PUBLIC || "";
  const privKey = process.env.MJ_APIKEY_PRIVATE || "";
  const sender = process.env.MAILJET_SENDER_EMAIL || "noreply@coreshiftdiet.com";

  if (!pubKey || !privKey) return false;

  const payload = {
    Messages: [{
      From: { Email: sender, Name: "CoreShift" },
      To: [{ Email: to, Name: to.split("@")[0] }],
      Subject: subject,
      HTMLPart: html
    }]
  };

  const creds = Buffer.from(`${pubKey}:${privKey}`).toString("base64");
  const resp = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Basic ${creds}`
    },
    body: JSON.stringify(payload)
  });

  return resp.ok;
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid JSON" }) };
  }

  const { email, language = "fr" } = body;

  if (!email || !email.includes("@")) {
    return {
      statusCode: 400,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ error: language === "fr" ? "Veuillez entrer une adresse email valide." : "Please enter a valid email address." })
    };
  }

  const token = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
  const lang = language === "en" ? "en" : "fr";

  // Check Stripe
  const stripeKey = process.env.STRIPE_SECRET_KEY || "";
  const stripeLive = stripeKey.length > 10 && stripeKey !== "MY_STRIPE_SECRET_KEY";

  if (stripeLive) {
    try {
      const stripe = new Stripe(stripeKey, { apiVersion: "2025-01-27.acacia" });
      const baseUrl = process.env.URL || `https://${event.headers.host}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: [{
          price_data: {
            currency: "eur",
            product: "prod_UhOEIVK9FdqnZx",
            unit_amount: 5000,
          },
          quantity: 1,
        }],
        mode: "payment",
        customer_email: email.toLowerCase().trim(),
        success_url: `${baseUrl}/api/checkout/success?session_id={CHECKOUT_SESSION_ID}&email=${encodeURIComponent(email)}&language=${lang}&token=${token}`,
        cancel_url: `${baseUrl}/?status=canceled`,
      });

      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ success: true, stripeSessionUrl: session.url, stripeLive: true })
      };
    } catch (err) {
      return {
        statusCode: 500,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ error: `Stripe error: ${err.message}` })
      };
    }
  }

  // Simulation mode
  const baseUrl = process.env.URL || `https://${event.headers.host}`;
  const downloadUrl = `${baseUrl}/download?email=${encodeURIComponent(email)}&token=${token}`;
  const subject = lang === "en"
    ? "Your Practical Guide: Weight Loss & Intermittent Fasting"
    : "Votre Guide Pratique : Perte de poids & Jeûne intermittent";
  const html = buildEmailHtml(downloadUrl, lang);

  let delivered = false;
  try {
    delivered = await sendMailjet(email, subject, html, lang);
  } catch (e) {
    // silent
  }

  return {
    statusCode: 200,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      success: true,
      purchase: { email: email.toLowerCase().trim(), token, language: lang },
      downloadUrl,
      deliveredSimulated: !delivered,
      notes: delivered ? "Sent via Mailjet" : "Simulated (configure Mailjet keys to send real emails)"
    })
  };
};
