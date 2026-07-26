# Matrice Impact × Effort

Application web **personnelle** pour organiser mon travail (prospection, campagnes, ops). Elle remplace une feuille Excel ou une liste brute par un **tableau impact × effort** : je vois d’un coup ce qui est prioritaire, ce qui peut attendre, et dans quel ordre enchaîner les tâches.

Tout tourne **en local** dans le navigateur (pas de backend, pas de compte). Les données vivent dans le `localStorage` de la machine utilisée.

**Live :** https://matrix.axel-lapierre.dev

---

## Ce que fait l’app

### Tableau 3×3 (cœur du produit)

Les tâches sont placées dans une grille selon deux axes :

|  | Effort faible (−e) | Effort moyen | Effort élevé (++e) |
|--|-------------------|--------------|-------------------|
| **Impact ++** | Quick wins | … | Gros chantiers |
| **Impact moyen** | … | … | … |
| **Impact faible** | … | … | … |

Chaque case a un libellé court (`++i · −e`, `i · e`, etc.). Une tâche est positionnée via ses notes **impact** et **effort** (0–10, avec seuils haut/bas pour déterminer la case).

**La priorité métier = la position dans ce tableau** (quelle case, puis l’ordre des cartes dans la case), pas un score magique calculé ailleurs.

### Glisser-déposer

- Réordonner les tâches **dans une case**
- Déplacer une tâche **vers une autre case** (impact/effort mis à jour automatiquement)
- Déposer une tâche dans le **backlog**

### Sous le tableau

- **Liste priorisée** : même ordre que la lecture du tableau (cases de haut en bas, puis ordre interne)
- **Copier la liste** : export texte pour coller ailleurs (Notion, Slack, etc.)
- **Backlog** : tâches volontairement hors matrice

### Modale d’édition (clic sur une tâche)

- N° de tâche, titre, description optionnelle
- **Durée** : champ texte libre pour notes perso (ex. `2h30`) — **n’influence pas** le placement
- Impact / effort : utilisés uniquement pour la case du tableau
- Ordre dans la case, envoi au backlog, suppression

### Persistance

Au chargement, l’app relit le `localStorage`. Bouton **« Réinitialiser la liste »** pour recharger la liste initiale (fichier seed local ou exemples).

---

## Comment c’est fait (technique)

### Stack

| Couche | Choix |
|--------|--------|
| UI | React 19 + TypeScript |
| Build | Vite 8 |
| Styles | CSS vanilla (thème sombre) |
| Données | `localStorage` (clé versionnée) |
| Déploiement | Fichiers statiques (`npm run build` → `dist/`) |

Pas de lib UI, pas de state manager global : un hook `useTasks` centralise CRUD + déplacement, les composants restent simples.

### Architecture

```
src/
├── App.tsx                 # Layout : matrice + liste + backlog + modale
├── types.ts                # Task, cases matrice, libellés
├── data/
│   ├── seedTasks.ts        # Charge seed local OU exemple (import.meta.glob)
│   ├── seedTasks.example.ts # Placeholder versionné
│   └── seedTasks.local.ts   # Liste perso (gitignored)
├── hooks/
│   └── useTasks.ts         # État, sauvegarde, moveTask, backlog
├── lib/
│   ├── levels.ts           # Seuils impact/effort → case 3×3
│   ├── priority.ts         # Groupement par case, ordre priorisé
│   ├── storage.ts          # load/save localStorage
│   ├── taskTitle.ts        # Format « N. Titre »
│   └── copyList.ts         # Texte pour le presse-papiers
└── components/
    ├── ImpactEffortMatrix.tsx
    ├── PriorityList.tsx
    ├── BacklogPanel.tsx
    ├── TaskEditModal.tsx
    └── …
```

### Règles métier (résumé)

1. **Case** : `impact` et `effort` ≥ 7 → haut, ≤ 3 → bas, sinon moyen.
2. **Ordre dans une case** : champ `sortOrder` (mis à jour au drag-and-drop).
3. **Liste copiable** : parcours des cases dans l’ordre de priorité des quadrants (`++i·−e` en premier, etc.), puis `sortOrder` dans chaque case.

---

## Installation et lancement

Prérequis : Node.js 18+.

```bash
cd "Matrice Eisenhower"
npm install
npm run dev
```

Ouvrir l’URL affichée (souvent `http://localhost:5173`).

```bash
npm run build    # production → dist/
npm run preview  # prévisualiser le build
```

---

## Données personnelles et Git

Ce dépôt est pensé pour le **code**, pas pour ma liste de tâches réelle.

| Élément | Versionné ? |
|---------|-------------|
| Code source | Oui |
| `src/data/seedTasks.example.ts` | Oui (tâches fictives) |
| `src/data/seedTasks.local.ts` | **Non** (`.gitignore`) |
| Dossier `data/` (exports JSON, etc.) | **Non** |
| État dans le navigateur (`localStorage`) | Jamais dans Git |

Sur une nouvelle machine : copier `seedTasks.example.ts` → `seedTasks.local.ts`, puis personnaliser, ou laisser les exemples et modifier dans l’app.

---

## Scripts npm

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de dev Vite |
| `npm run build` | Build TypeScript + bundle production |
| `npm run preview` | Sert le dossier `dist/` |
| `npm run lint` | ESLint |

---

## Contexte

Outil interne pour mon usage professionnel (Majoli). Pas destiné à être un SaaS ou un produit grand public — volontairement minimal, rapide à faire évoluer.
