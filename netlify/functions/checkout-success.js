const Stripe = require("stripe");

function buildEmailHtml(downloadUrl, language) {
  if (language === "en") {
    return `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e1e1e9;border-radius:12px;background-color:#fbfbf9;color:#1a1a1a;">
      <h1 style="font-size:24px;font-weight:900;letter-spacing:-1px;text-transform:uppercase;margin-bottom:4px;color:#059669;">CoreShift.</h1>
      <p style="font-size:14px;text-transform:uppercase;font-weight:700;color:#9ca3af;margin:0 0 20px 0;">Payment Confirmation & Digital Delivery</p>
      <p style="font-size:16px;line-height:1.5;margin-bottom:24px;">Hello,<br><br>Thank you for purchasing our <strong>Practical Guide: Weight Loss &amp; Intermittent Fasting</strong>. Your payment of <strong>€50.00</strong> was processed successfully via Stripe.</p>
      <div style="background-color:#ffffff;padding:24px;border:1px solid #e5e7eb;border-radius:8px;text-align:center;margin-bottom:24px;">
        <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Your Unique Download Link</h2>
        <p style="font-size:13px;color:#4b5563;margin:0 0 16px 0;">This manual includes comprehensive nutrition guidance, daily templates, meal schedules, and goal tracker pages.</p>
        <a href="${downloadUrl}" style="display:inline-block;background-color:#1a1a1a;color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:6px;font-weight:700;font-size:14px;">Download Guide PDF</a>
      </div>
      <p style="font-size:12px;color:#6b7280;line-height:1.4;">If you have any questions, simply reply to this email.<br><br>© 2026 CoreShift Dynamics Inc. All Rights Reserved.</p>
    </div>`;
  }
  return `<div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:20px;border:1px solid #e1e1e9;border-radius:12px;background-color:#fbfbf9;color:#1a1a1a;">
    <h1 style="font-size:24px;font-weight:900;letter-spacing:-1px;text-transform:uppercase;margin-bottom:4px;color:#059669;">CoreShift.</h1>
    <p style="font-size:14px;text-transform:uppercase;font-weight:700;color:#9ca3af;margin:0 0 20px 0;">Confirmation de paiement &amp; Guide numérique</p>
    <p style="font-size:16px;line-height:1.5;margin-bottom:24px;">Bonjour,<br><br>Merci d'avoir acheté notre <strong>Guide pratique : Perte de poids et jeûne intermittent</strong>. Votre paiement de <strong>50,00 €</strong> a été traité avec succès via Stripe.</p>
    <div style="background-color:#ffffff;padding:24px;border:1px solid #e5e7eb;border-radius:8px;text-align:center;margin-bottom:24px;">
      <h2 style="font-size:18px;font-weight:700;margin:0 0 12px 0;">Votre lien de téléchargement unique</h2>
      <p style="font-size:13px;color:#4b5563;margin:0 0 16px 0;">Ce guide comporte des explications, le programme étape par étape, des exemples de menus et des calculateurs d'objectifs.</p>
      <a href="${downloadUrl}" style="display:inline-block;background-color:#1a1a1a;color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:6px;font-weight:700;font-size:14px;">Télécharger le Guide en PDF</a>
    </div>
    <p style="font-size:12px;color:#6b7280;line-height:1.4;">Si vous avez des questions, répondez simplement à cet email.<br><br>© 2026 CoreShift Dynamics Inc. Tous droits réservés.</p>
  </div>`;
}

async function sendMailjet(to, subject, html) {
  const pubKey = process.env.MJ_APIKEY_PUBLIC || "";
  const privKey = process.env.MJ_APIKEY_PRIVATE || "";
  const sender = process.env.MAILJET_SENDER_EMAIL || "noreply@coreshiftdiet.com";
  if (!pubKey || !privKey) return false;
  const creds = Buffer.from(`${pubKey}:${privKey}`).toString("base64");
  const resp = await fetch("https://api.mailjet.com/v3.1/send", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Basic ${creds}` },
    body: JSON.stringify({ Messages: [{ From: { Email: sender, Name: "CoreShift" }, To: [{ Email: to }], Subject: subject, HTMLPart: html }] })
  });
  return resp.ok;
}

exports.handler = async (event) => {
  const params = new URLSearchParams(event.rawQuery || "");
  const sessionId = params.get("session_id");
  const email = params.get("email") || "";
  const language = params.get("language") || "fr";
  const token = params.get("token") || Math.random().toString(36).substring(2, 15);

  const stripeKey = process.env.STRIPE_SECRET_KEY || "";
  const baseUrl = process.env.URL || `https://${event.headers.host}`;

  if (!sessionId || !stripeKey || stripeKey === "MY_STRIPE_SECRET_KEY") {
    return { statusCode: 302, headers: { Location: "/?status=error&msg=missing_session" } };
  }

  try {
    const stripe = new Stripe(stripeKey, { apiVersion: "2025-01-27.acacia" });
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== "paid") {
      return { statusCode: 302, headers: { Location: "/?status=canceled" } };
    }

    const finalEmail = (email || session.customer_email || "").toLowerCase().trim();
    const downloadUrl = `${baseUrl}/download?email=${encodeURIComponent(finalEmail)}&token=${token}`;
    const lang = language === "en" ? "en" : "fr";
    const subject = lang === "en"
      ? "Your Practical Guide: Weight Loss & Intermittent Fasting"
      : "Votre Guide Pratique : Perte de poids & Jeûne intermittent";
    const html = buildEmailHtml(downloadUrl, lang);

    try { await sendMailjet(finalEmail, subject, html); } catch (e) { /* silent */ }

    return {
      statusCode: 302,
      headers: { Location: `/?status=success&email=${encodeURIComponent(finalEmail)}&token=${token}` }
    };
  } catch (err) {
    return { statusCode: 302, headers: { Location: `/?status=error&msg=${encodeURIComponent(err.message)}` } };
  }
};
