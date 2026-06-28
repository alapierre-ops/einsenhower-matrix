import { useCallback, useEffect, useMemo, useState } from 'react';
import { createSeedTasks } from '../data/seedTasks';
import { CELL_PRESETS } from '../lib/levels';
import { getMatrixCell } from '../lib/levels';
import { loadAppData, saveAppData } from '../lib/storage';
import { stripTitleNumber } from '../lib/taskTitle';
import type { AppData, MatrixCell, Task } from '../types';

export type TaskInput = {
  number: number;
  sortOrder?: number;
  title: string;
  description?: string;
  duration?: string;
  impact: number;
  effort: number;
};

export function useTasks() {
  const [data, setData] = useState<AppData>(() => loadAppData());

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const activeTasks = useMemo(
    () => data.tasks.filter((t) => t.status === 'active'),
    [data.tasks],
  );

  const backlogTasks = useMemo(
    () =>
      data.tasks
        .filter((t) => t.status === 'backlog')
        .sort((a, b) => a.number - b.number),
    [data.tasks],
  );

  const nextTaskNumber = useMemo(() => {
    if (data.tasks.length === 0) return 1;
    return Math.max(...data.tasks.map((t) => t.number)) + 1;
  }, [data.tasks]);

  const addTask = useCallback((input: TaskInput) => {
    const title = stripTitleNumber(input.title.trim());
    if (!title) return;

    setData((prev) => {
      const cell = getMatrixCell(input.impact, input.effort);
      const maxOrderInCell = prev.tasks
        .filter(
          (t) =>
            t.status === 'active' && getMatrixCell(t.impact, t.effort) === cell,
        )
        .reduce((max, t) => Math.max(max, t.sortOrder), 0);

      const task: Task = {
        id: crypto.randomUUID(),
        number: input.number,
        sortOrder: input.sortOrder ?? maxOrderInCell + 1,
      title,
      ...(input.description?.trim() ? { description: input.description.trim() } : {}),
      ...(input.duration?.trim() ? { duration: input.duration.trim() } : {}),
      impact: input.impact,
      effort: input.effort,
        createdAt: Date.now(),
        status: 'active',
      };
      return { ...prev, tasks: [...prev.tasks, task] };
    });
  }, []);

  const updateTask = useCallback((id: string, input: Partial<TaskInput>) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== id) return task;
        const next: Task = { ...task };
        if (input.number !== undefined) next.number = input.number;
        if (input.sortOrder !== undefined) next.sortOrder = input.sortOrder;
        if (input.title !== undefined) {
          next.title = stripTitleNumber(input.title.trim()) || task.title;
        }
        if (input.description !== undefined) {
          const desc = input.description.trim();
          if (desc) next.description = desc;
          else delete next.description;
        }
        if (input.duration !== undefined) {
          const dur = input.duration.trim();
          if (dur) next.duration = dur;
          else delete next.duration;
        }
        if (input.impact !== undefined) next.impact = input.impact;
        if (input.effort !== undefined) next.effort = input.effort;
        return next;
      }),
    }));
  }, []);

  const moveTask = useCallback(
    (taskId: string, targetCell: MatrixCell, insertIndex?: number) => {
      const preset = CELL_PRESETS[targetCell];
      setData((prev) => {
        const dragged = prev.tasks.find((t) => t.id === taskId);
        if (!dragged) return prev;

        const updatedDragged: Task = {
          ...dragged,
          impact: preset.impact,
          effort: preset.effort,
          status: 'active',
        };

        const cellTasks = prev.tasks
          .filter(
            (t) =>
              t.status === 'active' &&
              t.id !== taskId &&
              getMatrixCell(t.impact, t.effort) === targetCell,
          )
          .sort((a, b) => a.sortOrder - b.sortOrder || a.number - b.number);

        const idx = Math.min(insertIndex ?? cellTasks.length, cellTasks.length);
        const newOrder = [...cellTasks.slice(0, idx), updatedDragged, ...cellTasks.slice(idx)];
        const sortUpdates = new Map(newOrder.map((t, i) => [t.id, i + 1]));

        return {
          ...prev,
          tasks: prev.tasks.map((t) => {
            if (!sortUpdates.has(t.id)) return t;
            const base = t.id === taskId ? updatedDragged : t;
            return { ...base, sortOrder: sortUpdates.get(t.id)! };
          }),
        };
      });
    },
    [],
  );

  const removeTask = useCallback((id: string) => {
    setData((prev) => ({ ...prev, tasks: prev.tasks.filter((t) => t.id !== id) }));
  }, []);

  const moveToBacklog = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: 'backlog' as const } : t,
      ),
    }));
  }, []);

  const restoreFromBacklog = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, status: 'active' as const } : t,
      ),
    }));
  }, []);

  const resetToSeed = useCallback(() => {
    setData({ tasks: createSeedTasks(), seedVersion: data.seedVersion });
  }, [data.seedVersion]);

  return {
    activeTasks,
    backlogTasks,
    nextTaskNumber,
    addTask,
    updateTask,
    moveTask,
    removeTask,
    moveToBacklog,
    restoreFromBacklog,
    resetToSeed,
  };
}
