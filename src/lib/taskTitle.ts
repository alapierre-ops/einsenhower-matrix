import type { Task } from '../types';

export function formatTaskTitle(task: Pick<Task, 'number' | 'title'>): string {
  const stripped = task.title.replace(/^\d+\.\s*/, '').trim();
  return `${task.number}. ${stripped || task.title}`;
}

export function parseNumberFromTitle(title: string, fallback = 0): number {
  const match = title.match(/^(\d+)\.\s*/);
  return match ? Number(match[1]) : fallback;
}

export function stripTitleNumber(title: string): string {
  return title.replace(/^\d+\.\s*/, '').trim();
}
