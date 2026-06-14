# CoreShift — Guide Perte de Poids & Jeûne Intermittent
**Site statique Netlify + Netlify Functions (Express remplacé)**

---

## Structure du projet

```
netlify-site/
├── index.html                        ← Page d'accueil (tout-en-un, vanilla JS)
├── netlify.toml                      ← Config Netlify (redirects, functions)
├── package.json                      ← Dépendance Stripe pour les Functions
├── .env.example                      ← Variables d'environnement à configurer
└── netlify/
    └── functions/
        ├── config.js                 ← GET  /api/config
        ├── checkout-create.js        ← POST /api/checkout/create
        ├── checkout-success.js       ← GET  /api/checkout/success (redirect Stripe)
        └── download.js               ← GET  /download  (ebook HTML)
```

---

## Déploiement en 5 étapes

### 1. Pousser sur GitHub
```bash
cd netlify-site
git init
git add .
git commit -m "CoreShift — Netlify deploy"
git remote add origin https://github.com/votre-user/coreshift-netlify.git
git push -u origin main
```

### 2. Connecter à Netlify
1. Aller sur [netlify.com](https://netlify.com) → **Add new site → Import from Git**
2. Sélectionner votre dépôt GitHub
3. Paramètres de build :
   - **Build command** : *(laisser vide)*
   - **Publish directory** : `.`
4. Cliquer **Deploy site**

### 3. Configurer les variables d'environnement
Dans **Netlify → Site → Environment variables**, ajouter :

| Clé | Valeur | Obligatoire |
|-----|--------|-------------|
| `STRIPE_SECRET_KEY` | `sk_live_...` ou `sk_test_...` | Pour Stripe live |
| `MJ_APIKEY_PUBLIC` | Clé publique Mailjet | Pour emails réels |
| `MJ_APIKEY_PRIVATE` | Clé privée Mailjet | Pour emails réels |
| `MAILJET_SENDER_EMAIL` | `noreply@votredomaine.com` | Pour emails réels |

> **Sans ces clés**, le site fonctionne en mode sandbox : les paiements sont simulés et les emails s'affichent dans la console du bas de page.

### 4. Redéployer après les variables
Aller dans **Deploys → Trigger deploy → Deploy site**

### 5. Configurer le domaine personnalisé (optionnel)
Dans **Domain settings**, ajouter votre domaine et configurer les DNS.

---

## Mode Sandbox (sans clés API)

Le site fonctionne intégralement sans aucune clé :
- ✅ L'interface de paiement simule la transaction
- ✅ Un lien de téléchargement est généré automatiquement
- ✅ L'email simulé s'affiche dans la console en bas de page
- ✅ Le guide est accessible en HTML interactif avec bouton PDF

---

## Mode Production (avec clés API)

### Avec Stripe uniquement (`STRIPE_SECRET_KEY`)
- Le formulaire carte disparaît, remplacé par un bouton Stripe Checkout
- L'utilisateur est redirigé vers la page Stripe officielle
- Après paiement, Stripe renvoie vers `/api/checkout/success`
- Le guide est envoyé par email si Mailjet est configuré

### Avec Mailjet (`MJ_APIKEY_PUBLIC` + `MJ_APIKEY_PRIVATE` + `MAILJET_SENDER_EMAIL`)
- L'email est envoyé en temps réel à l'adresse de l'acheteur
- Il contient un lien unique de téléchargement sécurisé par token

---

## Personnalisation rapide

| Élément | Fichier | Ligne |
|---------|---------|-------|
| Prix affiché | `index.html` | Chercher `€50.00` |
| Prix Stripe | `netlify/functions/checkout-create.js` | `unit_amount: 5000` |
| Produit Stripe | `netlify/functions/checkout-create.js` | `product: 'prod_...'` |
| Contenu du guide | `netlify/functions/download.js` | Sections HTML |
| Textes FR/EN | `index.html` | Objet `T = { fr: {...}, en: {...} }` |

---

## Stack technique

- **Frontend** : HTML5 + CSS3 + JavaScript vanilla (zéro dépendance, zéro build)
- **Backend** : Netlify Functions (Node.js 18+, serverless)
- **Paiements** : Stripe Checkout (SDK v14)
- **Emails** : Mailjet API v3.1
- **Hébergement** : Netlify CDN (gratuit jusqu'à 100GB/mois)

---

*CoreShift Dynamics Inc. — 2026*
