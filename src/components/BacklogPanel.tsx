import { formatTaskTitle } from '../lib/taskTitle';
import type { Task } from '../types';

type BacklogPanelProps = {
  tasks: Task[];
  onOpenTask: (task: Task) => void;
  onDropTask?: (taskId: string) => void;
};

export function BacklogPanel({ tasks, onOpenTask, onDropTask }: BacklogPanelProps) {
  const handleDragOver = (e: React.DragEvent) => {
    if (!onDropTask) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent) => {
    if (!onDropTask) return;
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/task-id');
    if (taskId) onDropTask(taskId);
  };

  return (
    <section
      className="backlog-panel panel"
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <h2>Backlog</h2>
      <p className="panel__hint">
        Hors tableau. Glissez une tâche ici ou utilisez la modale.
      </p>
      {tasks.length === 0 ? (
        <p className="panel__empty panel__empty--drop">Déposez une tâche ici</p>
      ) : (
        <ul className="backlog-list">
          {tasks.map((task) => (
            <li key={task.id}>
              <button
                type="button"
                className="backlog-item"
                onClick={() => onOpenTask(task)}
              >
                <span className="backlog-item__title">{formatTaskTitle(task)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
