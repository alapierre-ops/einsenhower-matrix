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
    nextTaskNumber,
    addTask,
    updateTask,
    moveTask,
    removeTask,
    moveToBacklog,
    restoreFromBacklog,
  } = useTasks();

  const [editingTask, setEditingTask] = useState<Task | undefined>();
  const [isCreating, setIsCreating] = useState(false);

  const openTask = useCallback((task: Task) => {
    setIsCreating(false);
    setEditingTask(task);
  }, []);

  const openCreate = useCallback(() => {
    setEditingTask(undefined);
    setIsCreating(true);
  }, []);

  const closeModal = useCallback(() => {
    setEditingTask(undefined);
    setIsCreating(false);
  }, []);

  const modalOpen = isCreating || !!editingTask;

  return (
    <div className="app">
      <header className="app__header">
        <h1>Matrice Impact × Effort</h1>
        <p className="app__subtitle">
          Glissez-déposez dans le tableau · liste priorisée en dessous
        </p>
        <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
          + Ajouter une tâche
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

      {modalOpen && (
        <TaskEditModal
          task={editingTask}
          defaultNumber={nextTaskNumber}
          onClose={closeModal}
          onAdd={addTask}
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
