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

Le bouton « Télécharger l'application » pointe vers
`site/Caisse-Claire-1.1.0.apk`. Après chaque build :

```powershell
Copy-Item dist\Caisse-Claire-1.1.0.apk site\ -Force
```

Puis mettre à jour, si la version change, le nom du fichier et les mentions de
version dans `index.html` (boutons du hero, du menu et de la section
« Télécharger »).

L'APK est signé avec la clé de debug React Native : il s'installe en sideload,
mais ne peut pas être publié sur Google Play. Voir `../README.md` pour un AAB de
production.

## Mettre en ligne

Le dossier `site/` est autonome : n'importe quel hébergement statique convient.

- **GitHub Pages** : pousser le contenu de `site/` dans un dépôt public, activer
  Pages, le site est servi à `https://<compte>.github.io/<dépôt>/`. L'APK étant
  un fichier statique, le téléchargement fonctionne tel quel.
- **Netlify Drop** : glisser-déposer le dossier `site/` sur
  <https://app.netlify.com/drop>.
- **Cloudflare Pages** : upload direct du dossier.
- **Hébergement classique** : copier `site/` dans `public_html/`.

Pensez à mettre à jour `og:image` et à ajouter une URL canonique si le site est
hébergé à une adresse définitive.

> GitHub Pages sert les fichiers `.apk` en `application/octet-stream` ; le
> navigateur les télécharge, ce qui est le comportement voulu. Certains
> navigateurs Android affichent un avertissement sur le type de fichier :
> c'est normal pour une application installée hors Play Store.

## Structure

```
site/
├── index.html                     # page unique (sections ancrées)
├── styles.css                     # thème, animations, responsive
├── script.js                      # menu, reveals, compteurs, carrousel, parallaxe
├── confidentialite.html           # copie de store/privacy-policy.html + retour au site
├── Caisse-Claire-1.1.0.apk        # APK proposé au téléchargement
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
