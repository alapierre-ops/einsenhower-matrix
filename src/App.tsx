import { useCallback, useState } from 'react';
import { BacklogPanel } from './components/BacklogPanel';
import { ImpactEffortMatrix } from './components/ImpactEffortMatrix';
import { PriorityList } from './components/PriorityList';
import { TaskEditModal } from './components/TaskEditModal';
import { useTasks } from './hooks/useTasks';
import type { Task } from './types';

function App() {
  const {
    activeTasks,
    backlogTasks,
    updateTask,
    moveTask,
    removeTask,
    moveToBacklog,
    restoreFromBacklog,
    resetToSeed,
  } = useTasks();

  const [editingTask, setEditingTask] = useState<Task | undefined>();

  const openTask = useCallback((task: Task) => {
    setEditingTask(task);
  }, []);

  const closeModal = useCallback(() => {
    setEditingTask(undefined);
  }, []);

  return (
    <div className="app">
      <header className="app__header">
        <h1>Matrice Impact × Effort</h1>
        <p className="app__subtitle">
          Glissez-déposez dans le tableau · liste priorisée en dessous
        </p>
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={() => {
            if (window.confirm('Réinitialiser la liste Majoli ?')) {
              resetToSeed();
            }
          }}
        >
          Réinitialiser la liste
        </button>
      </header>

      <ImpactEffortMatrix
        tasks={activeTasks}
        onOpen={openTask}
        onMoveTask={moveTask}
      />

      <div className="app__below">
        <PriorityList tasks={activeTasks} onOpen={openTask} />
        <BacklogPanel
          tasks={backlogTasks}
          onOpenTask={openTask}
          onDropTask={moveToBacklog}
        />
      </div>

      {editingTask && (
        <TaskEditModal
          task={editingTask}
          onClose={closeModal}
          onSave={updateTask}
          onDelete={removeTask}
          onMoveToBacklog={moveToBacklog}
          onRestoreFromBacklog={restoreFromBacklog}
        />
      )}
    </div>
  );
}

export default App;
