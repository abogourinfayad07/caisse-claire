# Site vitrine — Caisse Claire

Site public animé (HTML/CSS/JS, aucune dépendance) qui présente l'application :
hero avec carrousel d'écrans, apparitions au défilement, compteurs animés,
parallaxe, section confidentialité et **téléchargement direct de l'APK Android**
avec instructions d'installation.

## Aperçu local

```bash
# depuis la racine du projet
python -m http.server 8088 --directory site
```

Puis ouvrir `http://localhost:8088`.

Ou double-cliquer `index.html` : le site fonctionne aussi en local, sans
serveur.

## Publier l'APK

Les boutons « Télécharger l'application » pointent vers **GitHub Releases**
(gratuit, sans limite de taille) :

```
https://github.com/abogourinfayad07/caisse-claire/releases/download/v<version>/Caisse-Claire-<version>.apk
```

L'APK pèse environ 32 Mo et n'est **pas** inclus dans le paquet du site : il
est servi par GitHub Releases, sans limite de taille. Après chaque build,
depuis la racine du projet :

```powershell
powershell -ExecutionPolicy Bypass -File tools\publish-netlify.ps1
```

Le script lit la version dans `index.html`, crée la release GitHub si besoin,
réécrit les liens de téléchargement et produit `dist/caisse-claire-netlify.zip`.
Mettre à jour le numéro de version dans `index.html` (boutons du hero, du menu
et de la section « Télécharger ») à chaque release.

L'APK est signé avec la clé de debug React Native : il s'installe en sideload,
mais ne peut pas être publié sur Google Play. Voir `../README.md` pour un AAB de
production.

## Mettre en ligne sur Netlify

**Site public :** <https://caisse-claire-app.netlify.app/>.
**Projet Netlify :** `caisse-claire-app` (badge Netlify désactivé, aucun
bandeau ajouté aux pages).

1. Lancer `tools\publish-netlify.ps1` (depuis la racine du projet).
2. Ouvrir <https://app.netlify.com/projects/caisse-claire-app> et déposer
   `dist/caisse-claire-netlify.zip` dans la zone « Déployer ».
3. Vérifier la page, la politique de confidentialité et le bouton de
   téléchargement.

Netlify sert le site gratuitement (100 Go de bande passante par mois) et ne
modifie pas le HTML. Le plan gratuit reste actif sans limite de durée.

### Autres hébergements

Le dossier `site/` est autonome : n'importe quel hébergement statique convient.

- **GitHub Pages** (secours actuel) : pousser le contenu de `site/` dans un
  dépôt public, activer Pages, le site est servi à
  `https://abogourinfayad07.github.io/caisse-claire/`. Le téléchargement passe
  par GitHub Releases.
- **Netlify Drop** : glisser-déposer le dossier `site/` sur
  <https://app.netlify.com/drop>.
- **Cloudflare Pages** : upload direct du dossier.
- **Hébergement classique** : copier `site/` dans `public_html/`.

> Sur GitHub Pages, l'APK de secours est servi en `application/octet-stream` :
> le navigateur le télécharge, ce qui est le comportement voulu. Certains
> navigateurs Android affichent un avertissement sur le type de fichier :
> c'est normal pour une application installée hors Play Store.

## Structure

```
site/
├── index.html                     # page unique (sections ancrées)
├── styles.css                     # thème, animations, responsive
├── script.js                      # menu, reveals, compteurs, carrousel, parallaxe
├── confidentialite.html           # copie de store/privacy-policy.html + retour au site
├── version.json                   # manifeste de mise à jour de l'app (généré par le script)
├── Caisse-Claire-1.4.0.apk        # copie de secours (exclue du paquet Netlify)
└── assets/
    ├── accueil.png                # captures issues de store/screenshots
    ├── bilan.png
    ├── credits.png
    ├── depense.png
    ├── cloture.png
    ├── icon.png
    ├── feature-graphic.png
    └── favicon.png
```

## Personnaliser

- **Couleurs et rayons** : variables `:root` en tête de `styles.css`.
- **Textes et ordre des sections** : directement dans `index.html`.
- **Vitesse des animations** : durée du carrousel dans `script.js`
  (`4200` ms), du bandeau dans `styles.css` (`38s`), des compteurs
  (`duration = 1400`).
- **Captures d'écran** : remplacer les fichiers de `site/assets/` en gardant les
  mêmes noms et le format 1080 × 1920, ou régénérer les captures avec
  `tools/shots/capture.mjs` puis recopier.

## Confidentialité

`confidentialite.html` est une copie de `store/privacy-policy.html`. Après avoir
rempli les mentions entre crochets (éditeur, adresse, e-mail) dans le fichier
source, recopier :

```powershell
Copy-Item store\privacy-policy.html site\confidentialite.html -Force
python tools/add_site_backlink.py
```

Le script `tools/add_site_backlink.py` rajoute le lien « Retour à Caisse
Claire » en haut de la page.

La politique couvre le fonctionnement hors ligne par défaut **et** la
sauvegarde cloud facultative via Supabase.

## Accessibilité et performances

- Respect de `prefers-reduced-motion` : toutes les animations sont coupées.
- Contenu visible sans JavaScript (les révélations ne s'activent qu'avec la
  classe `js`).
- Navigation clavier, lien d'évitement, `aria-current` sur le carrousel,
  libellés explicites.
- Aucune police distante, aucun script tiers, aucune requête réseau hors
  images : le site reste léger et fonctionne hors ligne.
