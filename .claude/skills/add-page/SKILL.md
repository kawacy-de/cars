---
name: add-page
description: Crée une nouvelle page (route) du site Next.js 16 en suivant les conventions du projet — MUI, types partagés, lien dans la navigation, protection par code d'accès si privée. Utiliser quand l'utilisateur veut ajouter une page, un onglet, une route ou un écran au site.
---

# Ajouter une page

## Avant d'écrire du code

Next.js 16 diffère de ce que tu connais. Lire les guides utiles dans `node_modules/next/dist/docs/01-app/01-getting-started/` :
`03-layouts-and-pages.md`, `05-server-and-client-components.md`, `14-metadata-and-og-images.md`, et `16-proxy.md` si la page est protégée.

Demander à l'utilisateur si ce n'est pas clair : chemin de la route, titre de l'onglet, page publique ou protégée.

## Étapes

1. **Page** : `src/app/<route>/page.tsx`, composant serveur par défaut. Modèle (`src/app/galerie/page.tsx`) :

   ```tsx
   import type { Metadata } from "next";
   import Container from "@mui/material/Container";
   import Typography from "@mui/material/Typography";

   export const metadata: Metadata = { title: "<Titre>" };

   export default function <Nom>Page() {
     return (
       <Container maxWidth="lg" sx={{ py: 4 }}>
         <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 700 }}>
           <Titre>
         </Typography>
         {/* contenu */}
       </Container>
     );
   }
   ```

2. **Composants** : réutiliser ceux de `src/components/` avant d'en créer. Un nouveau composant interactif va dans `src/components/<Nom>.tsx` avec `"use client"`, la page reste serveur et lui passe les données.

3. **UI** : composants MUI (`Box`, `Stack`, `Typography`, `Button`…), jamais `div`/`p`/`button` bruts. Couleurs et typo via le thème `src/theme.ts` (`sx`, `theme.palette`), pas de valeurs en dur.

4. **Données et logique** : lecture des JSON et calculs dans `src/lib/`, types partagés dans `src/types/`. Pas de `any`. Ne jamais modifier `src/data/*.json`.

5. **Navigation** : ajouter un onglet dans `src/components/MainNav.tsx` :
   `<Tab component={Link} href="/<route>" value="/<route>" label="<Label>" />`

6. **Page protégée** (seulement si demandé) : ajouter le chemin aux **deux** endroits, qui doivent rester synchrones :
   - `PROTECTED_PATHS` dans `src/lib/access.ts`
   - `config.matcher` dans `src/proxy.ts` : `"/<route>"` et `"/<route>/:path*"` (doit rester un littéral)

## Fin

`npm run lint` et `npm run build` doivent passer. Proposer de vérifier la page avec `npm run dev` sur http://localhost:3000/<route>.
