import type { EffortTier, ImpactTier, MatrixCell } from '../types';

export const TIER_HIGH = 7;
export const TIER_LOW = 3;

export function getImpactTier(impact: number): ImpactTier {
  if (impact >= TIER_HIGH) return 'high';
  if (impact <= TIER_LOW) return 'low';
  return 'medium';
}

export function getEffortTier(effort: number): EffortTier {
  if (effort >= TIER_HIGH) return 'high';
  if (effort <= TIER_LOW) return 'low';
  return 'medium';
}

export function getMatrixCell(impact: number, effort: number): MatrixCell {
  return `${getImpactTier(impact)}-${getEffortTier(effort)}`;
}

/** Priorité des cases : quick wins (++i, −e) d’abord. */
export const CELL_PRIORITY: Record<MatrixCell, number> = {
  'high-low': 0,
  'high-medium': 1,
  'high-high': 2,
  'medium-low': 3,
  'medium-medium': 4,
  'medium-high': 5,
  'low-low': 6,
  'low-medium': 7,
  'low-high': 8,
};

/** Scores suggérés par case (impact, effort). */
export const CELL_PRESETS: Record<MatrixCell, { impact: number; effort: number }> = {
  'high-low': { impact: 8, effort: 2 },
  'high-medium': { impact: 8, effort: 5 },
  'high-high': { impact: 8, effort: 8 },
  'medium-low': { impact: 5, effort: 2 },
  'medium-medium': { impact: 5, effort: 5 },
  'medium-high': { impact: 5, effort: 8 },
  'low-low': { impact: 2, effort: 2 },
  'low-medium': { impact: 2, effort: 5 },
  'low-high': { impact: 2, effort: 8 },
};
