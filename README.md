# Portfolio — Rwan Da Cunha

Portfolio de Rwan Da Cunha, étudiant en **BTS SIO option SISR** (Lycée Saint-Michel, Annecy).

Site statique fait main : **HTML / CSS / JavaScript**, zéro framework, zéro build.

## Fonctionnalités

- Hero avec une **topologie réseau animée** (canvas) qui réagit à la souris
- **Terminal interactif** : touche `T` ou bouton `>_` — commandes `help`, `whoami`, `skills`, `projets`, `open 1`, `ping`, `cv`, `contact`…
- Fiches projets détaillées en **modale** (démarche + ce que j'en retiens)
- Parcours filtrable (formation / expérience)
- Thème **clair / sombre** (mémorisé, suit le système par défaut)
- Responsive mobile, accessible au clavier, respecte `prefers-reduced-motion`

## Structure

```
index.html            contenu de la page
style.css             design
main.js               interactions
assets/docs/          CV et documents de projets (PDF)
assets/img/           photo et favicon
```

## Modifier le contenu

- **Textes, parcours, compétences, veille** → `index.html`
- **Détail des projets (modales)** → objet `PROJECTS` dans `main.js`
- **Commandes du terminal** → objet `COMMANDS` dans `main.js`
- **Couleur principale** → variable `--accent` en haut de `style.css`
- **CV** → remplacer `assets/docs/cv-rwan-da-cunha.pdf` (garder le même nom)

## Mise en ligne (GitHub Pages)

Settings → Pages → Source : *Deploy from a branch* → branche `main`, dossier `/ (root)`.
