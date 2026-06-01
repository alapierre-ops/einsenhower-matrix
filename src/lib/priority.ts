import { CELL_PRIORITY, getMatrixCell } from './levels';
import type { MatrixCell, Task } from '../types';

const ALL_CELLS = Object.keys(CELL_PRIORITY) as MatrixCell[];

export function tasksByCell(tasks: Task[]): Record<MatrixCell, Task[]> {
  const grouped = Object.fromEntries(ALL_CELLS.map((c) => [c, [] as Task[]])) as Record<
    MatrixCell,
    Task[]
  >;

  for (const task of tasks) {
    const cell = getMatrixCell(task.impact, task.effort);
    grouped[cell].push(task);
  }

  for (const cell of ALL_CELLS) {
    grouped[cell].sort((a, b) => a.sortOrder - b.sortOrder || a.number - b.number);
  }

  return grouped;
}

/** Ordre = lecture du tableau (cases puis ordre dans chaque case). */
export function getPrioritizedTasks(tasks: Task[]): Task[] {
  const active = tasks.filter((t) => t.status === 'active');
  const byCell = tasksByCell(active);
  const sortedCells = [...ALL_CELLS].sort((a, b) => CELL_PRIORITY[a] - CELL_PRIORITY[b]);
  return sortedCells.flatMap((cell) => byCell[cell]);
}
