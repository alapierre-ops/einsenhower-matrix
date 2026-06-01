import type { SeedDef } from './seedTypes';

/** Liste d’exemple (placeholder) — versionnée dans le dépôt. */
export const SEED_DEFS: SeedDef[] = [
  {
    number: 1,
    sortOrder: 1,
    title: 'Exemple : tâche prioritaire (quick win)',
    impact: 8,
    effort: 2,
  },
  {
    number: 2,
    sortOrder: 1,
    title: 'Exemple : projet structurant',
    impact: 8,
    effort: 8,
  },
  {
    number: 3,
    sortOrder: 1,
    title: 'Exemple : amélioration continue',
    impact: 5,
    effort: 5,
  },
  {
    number: 4,
    sortOrder: 1,
    title: 'Exemple : tâche basse priorité',
    impact: 2,
    effort: 2,
  },
];
