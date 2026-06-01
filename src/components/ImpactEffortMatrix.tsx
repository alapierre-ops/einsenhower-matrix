import { Fragment, useState } from 'react';
import { tasksByCell } from '../lib/priority';
import { formatTaskTitle } from '../lib/taskTitle';
import {
  CELL_SHORT_LABELS,
  EFFORT_COL_LABELS,
  IMPACT_ROW_LABELS,
  type EffortTier,
  type ImpactTier,
  type MatrixCell,
  type Task,
} from '../types';

const IMPACT_ROWS: ImpactTier[] = ['high', 'medium', 'low'];
const EFFORT_COLS: EffortTier[] = ['low', 'medium', 'high'];

function cellKey(impact: ImpactTier, effort: EffortTier): MatrixCell {
  return `${impact}-${effort}`;
}

type DropTarget = {
  cell: MatrixCell;
  index: number;
};

type ImpactEffortMatrixProps = {
  tasks: Task[];
  onOpen: (task: Task) => void;
  onMoveTask: (taskId: string, cell: MatrixCell, insertIndex?: number) => void;
};

export function ImpactEffortMatrix({ tasks, onOpen, onMoveTask }: ImpactEffortMatrixProps) {
  const byCell = tasksByCell(tasks);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    e.dataTransfer.setData('text/task-id', task.id);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(task.id);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDropTarget(null);
  };

  const handleCellDragOver = (e: React.DragEvent, cell: MatrixCell) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    const cellTasks = byCell[cell];
    setDropTarget({ cell, index: cellTasks.length });
  };

  const handleTaskDragOver = (e: React.DragEvent, cell: MatrixCell, index: number) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    setDropTarget({ cell, index });
  };

  const handleDrop = (e: React.DragEvent, cell: MatrixCell) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/task-id');
    if (!taskId) return;
    const index = dropTarget?.cell === cell ? dropTarget.index : byCell[cell].length;
    onMoveTask(taskId, cell, index);
    setDraggingId(null);
    setDropTarget(null);
  };

  return (
    <section className="matrix-section panel matrix-section--impact-effort">
      <h2>Matrice impact × effort</h2>
      <p className="panel__hint">
        Glissez-déposez pour réordonner ou changer de case. Cliquez pour modifier.
      </p>

      <div className="ie-matrix">
        <div className="ie-matrix__corner" />
        {EFFORT_COLS.map((effort) => (
          <div key={effort} className="ie-matrix__col-head">
            {EFFORT_COL_LABELS[effort]}
          </div>
        ))}

        {IMPACT_ROWS.map((impact) => (
          <Fragment key={impact}>
            <div className="ie-matrix__row-head">{IMPACT_ROW_LABELS[impact]}</div>
            {EFFORT_COLS.map((effort) => {
              const cell = cellKey(impact, effort);
              const cellTasks = byCell[cell];
              const isDropCell =
                dropTarget?.cell === cell && draggingId !== null;

              return (
                <div
                  key={cell}
                  className={`ie-matrix__cell ie-matrix__cell--${cell} ${isDropCell ? 'ie-matrix__cell--drop' : ''}`}
                  onDragOver={(e) => handleCellDragOver(e, cell)}
                  onDrop={(e) => handleDrop(e, cell)}
                >
                  <div className="ie-matrix__cell-label">{CELL_SHORT_LABELS[cell]}</div>
                  <div className="ie-matrix__cell-tasks">
                    {cellTasks.length === 0 ? (
                      <span className="ie-matrix__empty">—</span>
                    ) : (
                      cellTasks.map((task, index) => {
                        const isDragging = draggingId === task.id;
                        const isDropBefore =
                          dropTarget?.cell === cell &&
                          dropTarget.index === index &&
                          !isDragging;

                        return (
                          <div key={task.id} className="ie-task-wrap">
                            {isDropBefore && <div className="ie-drop-indicator" />}
                            <div
                              draggable
                              onDragStart={(e) => handleDragStart(e, task)}
                              onDragEnd={handleDragEnd}
                              onDragOver={(e) => handleTaskDragOver(e, cell, index)}
                              className={`ie-task ${isDragging ? 'ie-task--dragging' : ''}`}
                            >
                              <span className="ie-task__drag" aria-hidden="true">
                                ⋮⋮
                              </span>
                              <button
                                type="button"
                                className="ie-task__label"
                                onClick={() => onOpen(task)}
                              >
                                {formatTaskTitle(task)}
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                    {dropTarget?.cell === cell &&
                      dropTarget.index === cellTasks.length &&
                      draggingId && <div className="ie-drop-indicator" />}
                  </div>
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </section>
  );
}
