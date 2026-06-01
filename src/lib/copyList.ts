import { getPrioritizedTasks } from './priority';
import { formatTaskTitle } from './taskTitle';
import { CELL_SHORT_LABELS } from '../types';
import { getMatrixCell } from './levels';
import type { Task } from '../types';

export function formatTasksForCopy(tasks: Task[]): string {
  const sorted = getPrioritizedTasks(tasks);
  return sorted
    .map((task, index) => {
      const cell = getMatrixCell(task.impact, task.effort);
      return `${index + 1}. ${formatTaskTitle(task)} (${CELL_SHORT_LABELS[cell]})`;
    })
    .join('\n');
}
