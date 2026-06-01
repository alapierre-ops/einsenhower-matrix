import { createSeedTasks } from '../data/seedTasks';
import { parseNumberFromTitle, stripTitleNumber } from './taskTitle';
import type { AppData, Task, TaskStatus } from '../types';
import { CURRENT_SEED_VERSION } from '../types';

const STORAGE_KEY = 'impact-effort-data-v2';

function clampScore(value: unknown, fallback = 5): number {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(10, Math.max(0, Math.round(num)));
}

function parseTask(raw: unknown, index = 0): Task | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  if (typeof obj.id !== 'string') return null;

  const titleRaw =
    typeof obj.title === 'string' ? obj.title.trim() : stripTitleNumber(String(obj.title ?? ''));
  if (!titleRaw && typeof obj.title !== 'string') return null;

  const title = titleRaw || 'Sans titre';
  const status: TaskStatus = obj.status === 'backlog' ? 'backlog' : 'active';

  const impact = clampScore(obj.impact ?? obj.urgency, 5);
  const effort = clampScore(obj.effort, 5);

  const number =
    typeof obj.number === 'number' && Number.isFinite(obj.number)
      ? Math.round(obj.number)
      : parseNumberFromTitle(typeof obj.title === 'string' ? obj.title : '', index + 1);

  const sortOrder =
    typeof obj.sortOrder === 'number' && Number.isFinite(obj.sortOrder)
      ? Math.round(obj.sortOrder)
      : number;

  return {
    id: obj.id,
    number,
    sortOrder,
    title: stripTitleNumber(title),
    ...(typeof obj.description === 'string' && obj.description.trim()
      ? { description: obj.description.trim() }
      : {}),
    ...(typeof obj.duration === 'string' && obj.duration.trim()
      ? { duration: obj.duration.trim() }
      : {}),
    impact,
    effort,
    createdAt: typeof obj.createdAt === 'number' ? obj.createdAt : Date.now(),
    status,
  };
}

function loadFromJson(raw: string): AppData | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const seedVersion =
      typeof parsed.seedVersion === 'number' ? parsed.seedVersion : 0;

    let tasks: Task[] = [];
    if (Array.isArray(parsed)) {
      tasks = parsed.map((t, i) => parseTask(t, i)).filter((t): t is Task => t !== null);
    } else if (Array.isArray(parsed.tasks)) {
      tasks = parsed.tasks
        .map((t, i) => parseTask(t, i))
        .filter((t): t is Task => t !== null);
    }

    return { tasks, seedVersion };
  } catch {
    return null;
  }
}

export function loadAppData(): AppData {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    const data = loadFromJson(raw);
    if (data && data.seedVersion === CURRENT_SEED_VERSION && data.tasks.length > 0) {
      return data;
    }
  }

  return { tasks: createSeedTasks(), seedVersion: CURRENT_SEED_VERSION };
}

export function saveAppData(data: AppData): void {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...data, seedVersion: CURRENT_SEED_VERSION }),
  );
}
