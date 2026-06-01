import type { Task } from '../types';
import type { SeedDef } from './seedTypes';

const seedModules = import.meta.glob<{ SEED_DEFS: SeedDef[] }>(
  ['./seedTasks.local.ts', './seedTasks.example.ts'],
  { eager: true },
);

function getSeedDefs(): SeedDef[] {
  return (
    seedModules['./seedTasks.local.ts']?.SEED_DEFS ??
    seedModules['./seedTasks.example.ts']!.SEED_DEFS
  );
}

export function createSeedTasks(): Task[] {
  const defs = getSeedDefs();
  const now = Date.now();
  return defs.map((def, i) => ({
    id: `seed-${def.number}-${crypto.randomUUID()}`,
    number: def.number,
    sortOrder: def.sortOrder,
    title: def.title,
    ...(def.description ? { description: def.description } : {}),
    ...(def.duration ? { duration: def.duration } : {}),
    impact: def.impact,
    effort: def.effort,
    createdAt: now + i,
    status: 'active' as const,
  }));
}
