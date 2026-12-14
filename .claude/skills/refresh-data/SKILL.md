---
name: refresh-data
description: Régénère les données du site (voitures Notion dans src/data/cars.json, produits Otto dans src/data/otto-products.json) via les scripts, résume ce qui a changé et vérifie lint + build. Utiliser quand l'utilisateur veut mettre à jour, rafraîchir ou resynchroniser les voitures, la fiche Notion ou les produits Otto.
---

# Rafraîchir les données

Les fichiers `src/data/*.json` ne se modifient **jamais à la main** : uniquement via les scripts.
Ne jamais lire ni afficher `.env` (les scripts le chargent eux-mêmes).

## Étapes

1. Lancer le ou les fetch demandés (les deux par défaut) :
   - `npm run fetch:notion` → `src/data/cars.json` (besoin de `NOTION_TOKEN` et `NOTION_PAGE_ID` dans `.env`)
   - `npm run fetch:otto` → `src/data/otto-products.json`

   Si un script échoue pour une variable manquante, dire à l'utilisateur laquelle ajouter dans `.env`, sans ouvrir le fichier.

2. Résumer les changements :
   - `git diff --stat src/data/`
   - Pour `cars.json` : nombre de voitures avant/après, voitures ajoutées ou retirées (comparer avec `git show HEAD:src/data/cars.json`, via un petit script plutôt qu'en lisant tout le JSON).
   - Pour `otto-products.json` : nombre de produits avant/après.

3. Vérifier que le site supporte les nouvelles données :
   - `npm run lint`
   - `npm run build`

   Si le build casse à cause d'une nouvelle forme de données (nouveau type de bloc Notion, champ manquant), corriger le code (`src/types/`, `src/lib/`, `src/components/Notion/`), pas le JSON.

4. Ne pas commiter sans demande. Proposer un message du type `update datas`.
