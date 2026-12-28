# Projet cars

Site Next.js (App Router) qui affiche des fiches voitures issues de Notion et une galerie de produits issus d'Otto.

## Stack
- Next.js 16, React 19, TypeScript
- UI : MUI (`@mui/material`, thème dans `src/theme.ts`) + Tailwind 4
- Données des voitures : JSON statiques dans `src/data/`
- Notes du classement : MongoDB Atlas (`src/lib/mongodb.ts`, `src/lib/ratingsDb.ts`), brouillon dans le `localStorage`

## Structure
- `src/app/` : pages (`page.tsx` = accueil, `galerie/`, `classement/`)
- `src/components/` : composants ; `Notion/` = rendu des blocs Notion
- `src/lib/` : logique métier (matching Otto, noms de voitures, galerie)
- `src/types/` : types partagés
- `scripts/` : récupération des données

## Commandes
- `npm run dev` : serveur de dev (http://localhost:3000)
- `npm run lint` : ESLint, à lancer avant chaque commit
- `npm run build` : build de production
- `npm run fetch:notion` : régénère `src/data/cars.json` (nécessite `NOTION_TOKEN` et `NOTION_PAGE_ID` dans `.env`)
- `npm run fetch:otto` : régénère `src/data/otto-products.json`
- `npm run fetch:gts` : régénère `src/data/gts-products.json` (modèles GT Spirit)
- `/game` et `/pm` sont protégées par un code : variable `ACCESS_CODE` dans `.env` (voir `src/proxy.ts`) ; l'enregistrement des notes aussi
- Notes : `MONGODB_URI` dans `.env.local` (`npx vercel env pull .env.local`)

## Règles
- Ne jamais modifier à la main `src/data/*.json` : passer par les scripts.
- Ne jamais lire, afficher ou commiter `.env`.
- Typer avec TypeScript, éviter `any` ; mettre les types partagés dans `src/types/`.
- Réutiliser les composants existants avant d'en créer de nouveaux.
- Utiliser les composants MUI (`Box`, `Typography`, `Button`, `Stack`…) plutôt que du HTML brut (`div`, `p`, `button`…).
- Avant de terminer une tâche : `npm run lint` et `npm run build` doivent passer.

<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
