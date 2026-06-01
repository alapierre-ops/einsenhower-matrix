import { getPrioritizedTasks } from '../lib/priority';
import { formatTaskTitle } from '../lib/taskTitle';
import { getMatrixCell } from '../lib/levels';
import { CELL_SHORT_LABELS, type Task } from '../types';
import { CopyPriorityButton } from './CopyPriorityButton';

type PriorityListProps = {
  tasks: Task[];
  onOpen: (task: Task) => void;
};

export function PriorityList({ tasks, onOpen }: PriorityListProps) {
  const sorted = getPrioritizedTasks(tasks);

  return (
    <section className="priority-list panel">
      <div className="priority-list__head">
        <div>
          <h2>Ordre de priorité</h2>
          <p className="panel__hint">Même ordre que le tableau (cases puis position dans la case)</p>
        </div>
        <CopyPriorityButton tasks={tasks} />
      </div>
      {sorted.length === 0 ? (
        <p className="panel__empty">Aucune tâche active.</p>
      ) : (
        <ol className="priority-list__items">
          {sorted.map((task, index) => {
            const cell = getMatrixCell(task.impact, task.effort);
            return (
              <li key={task.id}>
                <button type="button" className="priority-list__item" onClick={() => onOpen(task)}>
                  <span className="priority-list__rank">{index + 1}</span>
                  <span className="priority-list__title">{formatTaskTitle(task)}</span>
                  <span className="priority-list__cell">{CELL_SHORT_LABELS[cell]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
