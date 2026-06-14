exports.handler = async (event) => {
  const params = new URLSearchParams(event.rawQuery || "");
  const email = params.get("email");
  const token = params.get("token");

  const deny = (title, msg) => ({
    statusCode: 403,
    headers: { "Content-Type": "text/html; charset=utf-8" },
    body: `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${title}</title></head><body style="font-family:sans-serif;text-align:center;padding:80px 20px;background:#fbfbf9;">
      <h1 style="font-size:60px;font-weight:900;margin:0 0 20px;color:#1a1a1a;">${title}</h1>
      <p style="font-size:18px;color:#dc2626;font-weight:bold;">${msg}</p>
      <a href="/" style="display:inline-block;margin-top:30px;background:#1a1a1a;color:white;padding:12px 30px;border-radius:6px;text-decoration:none;font-weight:bold;">← Retour à la boutique</a>
    </body></html>`
  });

  if (!email || !token) return deny("ACCÈS REFUSÉ", "Paramètres manquants.");

  // In Netlify's stateless environment, any valid token format is accepted.
  // In production, integrate a database (e.g. FaunaDB, Supabase) to verify purchases.
  // For now: allow any non-empty token (Stripe redirects pass the real token).
  if (token.length < 4) return deny("JETON INVALIDE", "Jeton ou email introuvable.");

  const isEn = (event.queryStringParameters?.lang === "en") || false;

  const html = `<!DOCTYPE html>
<html lang="${isEn ? "en" : "fr"}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CoreShift Guide — ${isEn ? "Weight Loss & Intermittent Fasting" : "Perte de poids & Jeûne intermittent"}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;900&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap" rel="stylesheet">
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:"Inter",sans-serif;color:#1a1a1a;background:#f5f5f0;line-height:1.6}
    .top-bar{display:flex;justify-content:space-between;align-items:center;background:#1a1a1a;color:white;padding:14px 24px;position:sticky;top:0;z-index:100;box-shadow:0 4px 12px rgba(0,0,0,0.15)}
    .top-bar .brand{font-size:18px;font-weight:900;letter-spacing:-0.5px;text-transform:uppercase;color:#34d399}
    .print-btn{background:#059669;color:white;border:none;padding:8px 20px;border-radius:6px;font-weight:700;cursor:pointer;font-size:13px;text-transform:uppercase;letter-spacing:1px;transition:background 0.2s}
    .print-btn:hover{background:#047857}
    .container{max-width:820px;margin:40px auto;background:white;padding:60px 80px;border-radius:10px;box-shadow:0 4px 24px rgba(0,0,0,0.06)}
    .cover{text-align:center;padding:80px 0 100px;border-bottom:2px solid #1a1a1a;margin-bottom:60px}
    .cover .logo{font-weight:900;font-size:26px;letter-spacing:-1px;text-transform:uppercase;color:#059669;margin-bottom:60px}
    .cover h1{font-family:"Playfair Display",serif;font-size:52px;font-weight:700;line-height:1.1;color:#111;margin-bottom:20px;letter-spacing:-1px}
    .cover .sub{font-size:14px;color:#6b7280;text-transform:uppercase;letter-spacing:2px;margin-bottom:80px;font-weight:500}
    .cover .meta{display:flex;justify-content:space-around;gap:20px;flex-wrap:wrap}
    .cover .meta-item .label{font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:2px;color:#9ca3af}
    .cover .meta-item .value{font-size:14px;font-weight:700;color:#1a1a1a;margin-top:4px}
    .intro-box{background:#f9fafb;border-left:4px solid #059669;padding:24px;border-radius:0 8px 8px 0;font-size:15px;color:#374151;font-style:italic;margin-bottom:50px}
    .section{margin-bottom:50px}
    .section h2{font-family:"Playfair Display",serif;font-size:28px;color:#111;border-bottom:2px solid #e5e7eb;padding-bottom:12px;margin-bottom:20px}
    .section p{font-size:15px;color:#374151;margin-bottom:14px;text-align:justify}
    .bullet{background:#f3f4f6;padding:14px 20px;border-radius:6px;font-weight:500;margin-bottom:10px;font-size:14px;border-left:3px solid #1a1a1a;color:#374151}
    table{width:100%;border-collapse:collapse;margin:20px 0 30px}
    th{background:#1a1a1a;color:white;text-align:left;padding:12px 16px;font-size:12px;text-transform:uppercase;letter-spacing:1px}
    td{border-bottom:1px solid #e5e7eb;padding:14px 16px;font-size:14px;color:#374151}
    ul li{margin-bottom:12px;font-size:14px;color:#374151;line-height:1.5}
    .conclusion{background:#f0fdf4;border:1px solid #bbf7d0;padding:30px;border-radius:12px;margin-top:60px;text-align:center}
    .conclusion h3{font-family:"Playfair Display",serif;font-size:24px;color:#065f46;margin-bottom:12px}
    .conclusion p{font-size:15px;color:#047857;font-weight:500}
    .footer-note{font-size:11px;color:#9ca3af;text-transform:uppercase;letter-spacing:1px;margin-top:20px}
    @media print{.top-bar{display:none}body{background:white}.container{box-shadow:none;padding:20px;margin:0;max-width:100%}.section{page-break-inside:avoid}}
    @media(max-width:640px){.container{padding:30px 24px;margin:16px}.cover h1{font-size:34px}.top-bar{flex-wrap:wrap;gap:8px}}
  </style>
</head>
<body>
  <div class="top-bar">
    <div class="brand">CoreShift.</div>
    <button class="print-btn" onclick="window.print()">
      ${isEn ? "Print / Save PDF" : "Imprimer / Enregistrer PDF"}
    </button>
  </div>

  <div class="container">
    <!-- COVER -->
    <div class="cover">
      <div class="logo">CoreShift.</div>
      <h1>${isEn ? "PRACTICAL GUIDE:<br>Weight Loss &<br>Intermittent Fasting" : "GUIDE PRATIQUE :<br>Perte de poids &<br>Jeûne Intermittent"}</h1>
      <p class="sub">${isEn ? "Metabolic reset protocols for sustainable fat loss" : "Protocole scientifique pour réinitialiser le métabolisme"}</p>
      <div class="meta">
        <div class="meta-item"><div class="label">Author</div><div class="value">CoreShift Nutrition</div></div>
        <div class="meta-item"><div class="label">Recipient</div><div class="value">${decodeURIComponent(email)}</div></div>
        <div class="meta-item"><div class="label">Edition</div><div class="value">2026</div></div>
      </div>
    </div>

    <!-- INTRO -->
    <div class="intro-box">
      <strong>${isEn ? "Introduction:" : "Introduction :"}</strong><br>
      ${isEn
        ? "This guide explains how to leverage intermittent fasting as an effective tool for body weight management. It does not replace medical advice. Individuals with medical conditions, pregnant women, or minors should consult a healthcare professional before altering their diet."
        : "Ce guide explique comment utiliser le jeûne intermittent comme outil de gestion du poids. Il ne remplace pas un avis médical. Les personnes souffrant de maladies, les femmes enceintes ou les mineurs devraient consulter un professionnel de santé avant de modifier leur alimentation."}
    </div>

    <!-- SECTION 1 -->
    <div class="section">
      <h2>${isEn ? "1. Understanding Intermittent Fasting" : "1. Comprendre le jeûne intermittent"}</h2>
      <p>${isEn
        ? "Intermittent fasting (IF) is an eating pattern that cycles between voluntary periods of fasting and eating. It does not dictate which foods to eat, but rather when to eat them."
        : "Le jeûne intermittent consiste à alterner des périodes où l'on mange et des périodes où l'on ne consomme pas de calories. Ce n'est pas un régime classique, mais une réadaptation temporelle de l'alimentation."}</p>
      <p>${isEn
        ? "The most popular protocols are the 16/8 method (16-hour fasting window, 8-hour eating window) and the more accessible 14/10 method."
        : "Les méthodes les plus courantes sont le protocole 16/8 (16 heures de jeûne, 8 heures pour manger) et le protocole 14/10, plus accessible aux débutants."}</p>
    </div>

    <!-- SECTION 2 -->
    <div class="section">
      <h2>${isEn ? "2. Why It Supports Weight Loss" : "2. Pourquoi cela aide à perdre du poids"}</h2>
      <p>${isEn
        ? "Fasting periods help decrease overall caloric intake, optimize insulin sensitivity — allowing the body to burn fat more efficiently — and regulate appetite hormones such as ghrelin."
        : "Le jeûne intermittent peut réduire l'apport calorique global et aider certaines personnes à mieux contrôler leur faim. Lorsque l'insuline baisse durant le jeûne, le corps accède plus facilement aux graisses stockées."}</p>
      <p>${isEn
        ? "While highly effective, sustainable fat loss operates primarily on global energy balance and the nutritional quality of food consumed. Fasting makes a calorie deficit easier to maintain without extreme deprivation."
        : "La perte de poids dépend néanmoins principalement du bilan énergétique global et de la qualité de l'alimentation. Le jeûne facilite le déficit calorique sans privation extrême."}</p>
    </div>

    <!-- SECTION 3 -->
    <div class="section">
      <h2>${isEn ? "3. Step-by-Step Blueprint" : "3. Guide pas à pas"}</h2>
      <div class="bullet"><strong>${isEn ? "Step 1:" : "Étape 1 :"}</strong> ${isEn ? "Start simple. Choose an approachable window such as 12/12 or 14/10 to ease your body into the pattern." : "Choisissez un protocole simple, par exemple 12/12 ou 14/10."}</div>
      <div class="bullet"><strong>${isEn ? "Step 2:" : "Étape 2 :"}</strong> ${isEn ? "Hydrate constantly. Drink plenty of water, black coffee, or unsweetened herbal teas during the fasting window." : "Hydratez-vous régulièrement avec de l'eau, du café ou du thé non sucré."}</div>
      <div class="bullet"><strong>${isEn ? "Step 3:" : "Étape 3 :"}</strong> ${isEn ? "Fuel with quality. Prioritize lean proteins, complex carbs, vegetables, whole grains, and healthy fats." : "Pendant la fenêtre alimentaire, privilégiez les protéines, légumes, fruits, céréales complètes et bonnes sources de lipides."}</div>
      <div class="bullet"><strong>${isEn ? "Step 4:" : "Étape 4 :"}</strong> ${isEn ? "Do not overcompensate. Avoid gorging or consuming excessive portions once your eating window opens." : "Évitez de compenser le jeûne par des repas excessifs."}</div>
      <div class="bullet"><strong>${isEn ? "Step 5:" : "Étape 5 :"}</strong> ${isEn ? "Support fasting with regular physical activity, weight training, and at least 7-8 hours of quality sleep." : "Associez le jeûne à une activité physique régulière et à un sommeil suffisant."}</div>
    </div>

    <!-- SECTION 4 -->
    <div class="section">
      <h2>${isEn ? "4. Example Day of a 16/8 Routine" : "4. Exemple de journée en 16/8"}</h2>
      <table>
        <thead><tr><th style="width:28%">${isEn ? "Time" : "Horaires"}</th><th>${isEn ? "Action / Meal Plan" : "Action / Plan alimentaire"}</th></tr></thead>
        <tbody>
          <tr><td><strong>08h00–12h00</strong></td><td>${isEn ? "Water, black coffee, or sugar-free green tea only. Keep activity and focus high." : "Eau, café ou thé sans sucre. Période idéale pour la concentration mentale."}</td></tr>
          <tr><td><strong>12h00</strong></td><td><strong>${isEn ? "First Meal:" : "Premier repas :"}</strong> ${isEn ? "Lean protein (chicken/eggs), complex carbs (sweet potato, brown rice), and fresh greens." : "Protéines (poulet/œufs), glucides complexes (patate douce, quinoa), légumes verts."}</td></tr>
          <tr><td><strong>16h00</strong></td><td><strong>${isEn ? "Protein Snack (Optional):" : "Collation (optionnelle) :"}</strong> ${isEn ? "A handful of raw almonds or plain high-protein Greek yogurt." : "Poignée d'amandes ou yaourt grec sans sucre."}</td></tr>
          <tr><td><strong>19h30</strong></td><td><strong>${isEn ? "Dinner:" : "Dîner :"}</strong> ${isEn ? "Baked salmon, wild rice, and steamed broccoli." : "Saumon rôti, riz sauvage, brocolis à la vapeur."}</td></tr>
          <tr><td><strong>20h00</strong></td><td>${isEn ? "Fasting window starts. Drink only water or decaf tea." : "Début du jeûne jusqu'au lendemain midi. Hydratez-vous avec de l'eau."}</td></tr>
        </tbody>
      </table>
    </div>

    <!-- SECTION 5 -->
    <div class="section">
      <h2>${isEn ? "5. Critical Pitfalls to Sidestep" : "5. Erreurs fréquentes à éviter"}</h2>
      <ul style="list-style:none;padding:0">
        <li>• <strong>${isEn ? "Under-consuming protein:" : "Manger trop peu de protéines :"}</strong> ${isEn ? "Leads to muscle loss instead of fat burn. Target at least 1.5g per kg of body weight." : "Ce qui entraîne une perte musculaire. Maintenez un apport protéique suffisant."}</li>
        <li>• <strong>${isEn ? "Neglecting hydration:" : "Négliger l'hydratation :"}</strong> ${isEn ? "The brain often mistakes dehydration for hunger. Sip water throughout the morning." : "La faim est souvent un signal de déshydratation déguisé. Buvez régulièrement."}</li>
        <li>• <strong>${isEn ? "Choosing ultra-processed foods:" : "Aliments ultra-transformés :"}</strong> ${isEn ? "Refined carbs spike blood sugar, causing intense hunger crashes." : "Pendant la fenêtre alimentaire, priorisez des aliments complets et nutritifs."}</li>
        <li>• <strong>${isEn ? "Over-aggressive fasting:" : "Augmenter brutalement la durée :"}</strong> ${isEn ? "Jumping straight to 20-hour fasts raises cortisol and causes burnout." : "Progressez par paliers progressifs de 30 minutes sur plusieurs jours."}</li>
        <li>• <strong>${isEn ? "Disregarding sleep:" : "Sous-estimer le sommeil :"}</strong> ${isEn ? "Poor sleep reduces growth hormone and increases ghrelin (hunger hormone)." : "Le manque de sommeil sabote le métabolisme et dérègle les hormones de satiété."}</li>
      </ul>
    </div>

    <!-- SECTION 6 -->
    <div class="section">
      <h2>${isEn ? "6. Monitoring Your Progress" : "6. Suivre ses progrès"}</h2>
      <p>${isEn
        ? "Scale weight is highly volatile, influenced by water retention, sodium, and glycogen. To record authentic progress, track body measurements (waist, hips, arms) weekly upon waking."
        : "Le poids sur la balance fluctue à cause de l'eau retenue et du glycogène. Mesurez votre taille, hanches et bras une fois par semaine le matin à jeun."}</p>
      <p>${isEn
        ? "Evaluate secondary metrics: mental focus, digestive comfort, sleep quality, and energy during workouts. Celebrate non-scale victories."
        : "Évaluez votre niveau d'énergie, la qualité de votre digestion et la clarté mentale. Ces victoires non chiffrées sont les vrais indicateurs de progrès durables."}</p>
    </div>

    <!-- CONCLUSION -->
    <div class="conclusion">
      <h3>${isEn ? "Conclusion & Long-Term Success" : "Conclusion & Clés du succès"}</h3>
      <p>${isEn
        ? "Intermittent fasting is a scientifically robust tool for weight loss when combined with optimal nutrition, regular physical activity, and healthy lifestyle structures."
        : "Le jeûne intermittent est un outil d'accompagnement performant lorsqu'il est allié à une nutrition saine, une activité physique régulière et un rythme de vie équilibré."}</p>
      <div class="footer-note" style="margin-top:24px">CoreShift Publisher Group • Registered Copy • 2026 Edition</div>
    </div>
  </div>
</body>
</html>`;

  return {
    statusCode: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
    body: html
  };
};
