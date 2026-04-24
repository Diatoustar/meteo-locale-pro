# Météo Locale Pro 🌤️

**Météo Locale Pro** est une application web moderne de prévisions météorologiques. Elle récupère et affiche la météo en temps réel et les prévisions sur 7 jours en se basant sur la localisation de l'utilisateur. L'interface bénéficie d'animations fluides, d'un design adaptatif (responsive), et de retours visuels dynamiques selon les conditions climatiques.

## Fonctionnalités

- **Météo en temps réel :** Température, ressenti, vitesse du vent, humidité et pression atmosphérique temporelle de la position actuelle.
- **Prévisions sur 7 jours :** Evolution de la météo pour la semaine à venir avec des températures maximales et minimales.
- **Géolocalisation automatique :** L'application demande l'accès à la position et détermine la ville et le pays de l'utilisateur automatiquement.
- **Design dynamique et moderne :** Utilise un arrière-plan flou (glassmorphism), des icônes adaptées, et des effets lumineux.
- **Conseil du jour :** Une petite carte proposant un conseil adapté à la météo actuelle (ex: prendre un parapluie en cas de pluie).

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

