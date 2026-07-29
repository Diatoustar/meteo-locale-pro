# Météo du jour

**Météo du jour** affiche les prévisions locales en temps réel : ciel actuel, heures à venir et semaine, avec une interface claire adaptée aux conditions.

## Fonctionnalités

- **Météo en temps réel :** Température, ressenti, vent (avec direction), humidité et pression.
- **Recherche de ville :** Autocomplétion via l’API de géocodage Open-Meteo.
- **Prévisions horaires :** Prochaines heures avec probabilité de précipitations.
- **Prévisions sur 7 jours :** Températures min/max avec barre d’amplitude.
- **Lever / coucher du soleil & UV :** Indicateurs du jour.
- **Géolocalisation :** Position automatique, avec repli sur Paris si refusée.
- **Ambiance dynamique :** Fond et accents adaptés aux conditions.
- **Conseil du jour :** Astuce contextuelle selon la météo.

## Stack Technique

- **Framework :** [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Langage :** [TypeScript](https://www.typescriptlang.org/)
- **Style :** [Tailwind CSS v4](https://tailwindcss.com/)
- **Animations :** [Framer Motion](https://motion.dev/)
- **Icônes :** [Lucide React](https://lucide.dev/)
- **Gestion des dates :** [date-fns](https://date-fns.org/)
- **APIs :** 
  - [Open-Meteo](https://open-meteo.com/) (Données météorologiques gratuites sans clé API)
  - [OpenStreetMap Nominatim](https://nominatim.org/) (Reverse geocoding pour la localisation)

## Installation et lancement

1. **Cloner ou télécharger le projet.**
2. **Installer les dépendances :**
   ```bash
   npm install
   ```
3. **Lancer le serveur de développement :**
   ```bash
   npm run dev
   ```
   L'application sera accessible (généralement) sur `http://localhost:3000` (ou sur un autre port via Vite).

## Scripts disponibles

Dans le dossier du projet, vous pouvez lancer :

- `npm run dev` : Lance l'application en mode développement.
- `npm run build` : Construit l'application pour la production dans le dossier `dist`.
- `npm run preview` : Lance un serveur pour prévisualiser la build de production.
- `npm run lint` : Vérifie les erreurs de typage TypeScript.
- `npm run clean` : Supprime le dossier `dist`.

