export type TaskStatus = 'active' | 'backlog';

export type ImpactTier = 'high' | 'medium' | 'low';
export type EffortTier = 'low' | 'medium' | 'high';

export type MatrixCell = `${ImpactTier}-${EffortTier}`;

export type Task = {
  id: string;
  number: number;
  /** Ordre d'affichage dans la case du tableau (priorité visuelle). */
  sortOrder: number;
  title: string;
  description?: string;
  /** Notes perso, n'influence pas le placement. */
  duration?: string;
  impact: number;
  effort: number;
  createdAt: number;
  status: TaskStatus;
};

export type AppData = {
  tasks: Task[];
  seedVersion: number;
};

export const CURRENT_SEED_VERSION = 2;

export const IMPACT_ROW_LABELS: Record<ImpactTier, string> = {
  high: 'Impact ++',
  medium: 'Impact moyen',
  low: 'Impact faible',
};

export const EFFORT_COL_LABELS: Record<EffortTier, string> = {
  low: '− effort',
  medium: 'Effort moyen',
  high: '++ effort',
};

export const CELL_SHORT_LABELS: Record<MatrixCell, string> = {
  'high-low': '++i · −e',
  'high-medium': '++i · e',
  'high-high': '++i · ++e',
  'medium-low': 'i · −e',
  'medium-medium': 'i · e',
  'medium-high': 'i · ++e',
  'low-low': '−i · −e',
  'low-medium': '−i · e',
  'low-high': '−i · ++e',
};
