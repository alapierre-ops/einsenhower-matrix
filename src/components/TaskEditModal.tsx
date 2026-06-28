import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { CELL_PRESETS } from '../lib/levels';
import { getMatrixCell } from '../lib/levels';
import { formatTaskTitle } from '../lib/taskTitle';
import { CELL_SHORT_LABELS, type MatrixCell, type Task } from '../types';
import type { TaskInput } from '../hooks/useTasks';
import { ScoreSlider } from './ScoreSlider';

const QUICK_CELLS: { label: string; cell: MatrixCell }[] = [
  { label: '++i · −e', cell: 'high-low' },
  { label: '++i · ++e', cell: 'high-high' },
  { label: 'i · −e', cell: 'medium-low' },
  { label: 'i · e', cell: 'medium-medium' },
  { label: '−i · −e', cell: 'low-low' },
];

type TaskEditModalProps = {
  task?: Task;
  defaultNumber: number;
  onClose: () => void;
  onSave?: (id: string, input: TaskInput) => void;
  onAdd?: (input: TaskInput) => void;
  onDelete?: (id: string) => void;
  onMoveToBacklog?: (id: string) => void;
  onRestoreFromBacklog?: (id: string) => void;
};

export function TaskEditModal({
  task,
  defaultNumber,
  onClose,
  onSave,
  onAdd,
  onDelete,
  onMoveToBacklog,
  onRestoreFromBacklog,
}: TaskEditModalProps) {
  const isCreate = !task;
  const isBacklog = task?.status === 'backlog';

  const [number, setNumber] = useState(task?.number ?? defaultNumber);
  const [sortOrder, setSortOrder] = useState(task?.sortOrder ?? 1);
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [duration, setDuration] = useState(task?.duration ?? '');
  const [impact, setImpact] = useState(task?.impact ?? 8);
  const [effort, setEffort] = useState(task?.effort ?? 2);

  useEffect(() => {
    if (task) {
      setNumber(task.number);
      setSortOrder(task.sortOrder);
      setTitle(task.title);
      setDescription(task.description ?? '');
      setDuration(task.duration ?? '');
      setImpact(task.impact);
      setEffort(task.effort);
    } else {
      setNumber(defaultNumber);
      setSortOrder(1);
      setTitle('');
      setDescription('');
      setDuration('');
      setImpact(8);
      setEffort(2);
    }
  }, [task, defaultNumber]);

  const backdropPressed = useRef(false);

  const isDirty =
    title.trim().length > 0 ||
    description.trim().length > 0 ||
    duration.trim().length > 0;

  const requestClose = useCallback(() => {
    if (isCreate && isDirty) {
      if (!window.confirm('Abandonner cette tâche en cours ?')) return;
    }
    onClose();
  }, [isCreate, isDirty, onClose]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') requestClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [requestClose]);

  const handleBackdropPointerDown = (e: React.PointerEvent) => {
    backdropPressed.current = e.target === e.currentTarget;
  };

  const handleBackdropPointerUp = (e: React.PointerEvent) => {
    if (isCreate) {
      backdropPressed.current = false;
      return;
    }
    if (backdropPressed.current && e.target === e.currentTarget) {
      requestClose();
    }
    backdropPressed.current = false;
  };

  const cell = getMatrixCell(impact, effort);

  const applyCell = (targetCell: MatrixCell) => {
    const preset = CELL_PRESETS[targetCell];
    setImpact(preset.impact);
    setEffort(preset.effort);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const input: TaskInput = {
      number,
      sortOrder,
      title,
      description,
      duration,
      impact,
      effort,
    };

    if (isCreate && onAdd) {
      onAdd(input);
    } else if (task && onSave) {
      onSave(task.id, input);
    }
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="presentation"
      onPointerDown={handleBackdropPointerDown}
      onPointerUp={handleBackdropPointerUp}
      onPointerCancel={() => {
        backdropPressed.current = false;
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <header className="modal__header">
          <h2 id="modal-title">{isCreate ? 'Nouvelle tâche' : `Tâche ${number}`}</h2>
          <button
            type="button"
            className="modal__close"
            onClick={requestClose}
            aria-label="Fermer"
          >
            ×
          </button>
        </header>

        {title.trim() && (
          <p className="modal__preview">
            {formatTaskTitle({ number, title })} — case {CELL_SHORT_LABELS[cell]}
          </p>
        )}

        <form className="modal__form" onSubmit={handleSubmit}>
          <label className="modal__field">
            <span>Titre</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Nom de la tâche"
              autoFocus
              required
            />
          </label>

          <div className="modal__presets">
            <span className="modal__presets-label">Case rapide</span>
            <div className="modal__presets-btns">
              {QUICK_CELLS.map(({ label, cell: c }) => (
                <button
                  key={c}
                  type="button"
                  className={`btn btn--ghost btn--sm ${cell === c ? 'btn--preset-active' : ''}`}
                  onClick={() => applyCell(c)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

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
            {!isCreate && (
              <label className="modal__field modal__field--inline">
                <span>Ordre dans la case</span>
                <input
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(Number(e.target.value) || 1)}
                />
              </label>
            )}
          </div>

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
              {isCreate ? 'Ajouter' : 'Enregistrer'}
            </button>
            <button type="button" className="btn btn--ghost" onClick={requestClose}>
              Annuler
            </button>
          </div>

          {!isCreate && task && (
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
              {onDelete && (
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
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
