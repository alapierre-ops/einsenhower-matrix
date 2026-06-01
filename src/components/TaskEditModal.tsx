import { useEffect, useState, type FormEvent } from 'react';
import { getMatrixCell } from '../lib/levels';
import { formatTaskTitle } from '../lib/taskTitle';
import { CELL_SHORT_LABELS, type Task } from '../types';
import type { TaskInput } from '../hooks/useTasks';
import { ScoreSlider } from './ScoreSlider';

type TaskEditModalProps = {
  task: Task;
  onClose: () => void;
  onSave: (id: string, input: TaskInput) => void;
  onDelete: (id: string) => void;
  onMoveToBacklog?: (id: string) => void;
  onRestoreFromBacklog?: (id: string) => void;
};

export function TaskEditModal({
  task,
  onClose,
  onSave,
  onDelete,
  onMoveToBacklog,
  onRestoreFromBacklog,
}: TaskEditModalProps) {
  const isBacklog = task.status === 'backlog';

  const [number, setNumber] = useState(task.number);
  const [sortOrder, setSortOrder] = useState(task.sortOrder);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [duration, setDuration] = useState(task.duration ?? '');
  const [impact, setImpact] = useState(task.impact);
  const [effort, setEffort] = useState(task.effort);

  useEffect(() => {
    setNumber(task.number);
    setSortOrder(task.sortOrder);
    setTitle(task.title);
    setDescription(task.description ?? '');
    setDuration(task.duration ?? '');
    setImpact(task.impact);
    setEffort(task.effort);
  }, [task]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const cell = getMatrixCell(impact, effort);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(task.id, {
      number,
      sortOrder,
      title,
      description,
      duration,
      impact,
      effort,
    });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="presentation">
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <header className="modal__header">
          <h2 id="modal-title">Tâche {number}</h2>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Fermer">
            ×
          </button>
        </header>

        <p className="modal__preview">
          {formatTaskTitle({ number, title })} — case {CELL_SHORT_LABELS[cell]}
        </p>

        <form className="modal__form" onSubmit={handleSubmit}>
          <div className="modal__field-row">
            <label className="modal__field modal__field--inline">
              <span>N° tâche</span>
              <input
                type="number"
                min={1}
                value={number}
                onChange={(e) => setNumber(Number(e.target.value) || 1)}
              />
            </label>
            <label className="modal__field modal__field--inline">
              <span>Ordre dans la case</span>
              <input
                type="number"
                min={1}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
              />
            </label>
          </div>

          <label className="modal__field">
            <span>Titre</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              autoFocus
            />
          </label>

          <label className="modal__field">
            <span>Description (optionnel)</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Notes, contexte…"
              className="modal__textarea"
            />
          </label>

          <label className="modal__field">
            <span>Durée (perso, optionnel)</span>
            <input
              type="text"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="ex. 2h30, 0,5j…"
            />
          </label>

          <ScoreSlider label="Impact (placement)" value={impact} onChange={setImpact} />
          <ScoreSlider label="Effort (placement)" value={effort} onChange={setEffort} />

          <div className="modal__actions">
            <button type="submit" className="btn btn--primary">
              Enregistrer
            </button>
            <button type="button" className="btn btn--ghost" onClick={onClose}>
              Annuler
            </button>
          </div>

          <div className="modal__secondary">
            {!isBacklog && onMoveToBacklog && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => {
                  onMoveToBacklog(task.id);
                  onClose();
                }}
              >
                Envoyer au backlog
              </button>
            )}
            {isBacklog && onRestoreFromBacklog && (
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  onRestoreFromBacklog(task.id);
                  onClose();
                }}
              >
                Remettre dans le tableau
              </button>
            )}
            <button
              type="button"
              className="btn btn--danger btn--sm"
              onClick={() => {
                if (confirm('Supprimer cette tâche ?')) {
                  onDelete(task.id);
                  onClose();
                }
              }}
            >
              Supprimer
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
