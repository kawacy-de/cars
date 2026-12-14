---
name: pre-commit
description: Vérifie que les changements sont prêts à être commités (lint, build, pas de secrets, pas de JSON de données modifié à la main) puis propose un message de commit. Utiliser quand l'utilisateur veut commiter, préparer un commit, ou vérifier que tout est propre avant de pousser.
---

# Avant de commiter

Ne jamais lire ni afficher le contenu de `.env`.

## Étapes

1. **État** : `git status --short` et `git diff --stat` (+ `--cached`). S'il n'y a rien à commiter, le dire et s'arrêter.

2. **Fichiers interdits** — bloquer et prévenir si l'un d'eux est modifié ou indexé :
   - `.env` ou `.env.*` (normalement ignorés par `.gitignore` ; vérifier avec `git ls-files '.env*'` qu'aucun n'est suivi)
   - un fichier contenant un secret visible dans le diff (token, clé API, `ACCESS_CODE=` avec une valeur)

3. **Données** : si `src/data/*.json` a changé, vérifier que ça vient des scripts (`npm run fetch:notion` / `fetch:otto`) et pas d'une édition manuelle. En cas de doute, demander à l'utilisateur ; proposer de relancer le skill `refresh-data`.

4. **Règles du projet** sur le diff (`git diff` sur `src/`) :
   - pas de `any` ajouté
   - pas de `div`/`p`/`button`/`span` bruts dans le JSX : utiliser MUI
   - types partagés dans `src/types/`
   - si une route protégée a été ajoutée, `PROTECTED_PATHS` (`src/lib/access.ts`) et `config.matcher` (`src/proxy.ts`) sont synchrones

   Signaler ce qui ne va pas ; corriger seulement si l'utilisateur est d'accord.

5. **Vérifications** — les deux doivent passer :
   - `npm run lint`
   - `npm run build`

   Montrer la ligne d'erreur décisive en cas d'échec, pas toute la sortie.

6. **Message** : proposer un message court, en anglais et en minuscules, dans le style de l'historique (`git log --oneline -10`), ex. `add new pages`, `update datas`.

7. Commiter seulement si l'utilisateur le demande. Ne jamais pousser sans demande explicite.
