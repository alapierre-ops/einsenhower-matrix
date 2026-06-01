import { useState } from 'react';
import { formatTasksForCopy } from '../lib/copyList';
import type { Task } from '../types';

type CopyPriorityButtonProps = {
  tasks: Task[];
};

export function CopyPriorityButton({ tasks }: CopyPriorityButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = formatTasksForCopy(tasks);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copier la liste :', text);
    }
  };

  return (
    <button
      type="button"
      className="btn btn--primary btn--sm"
      onClick={handleCopy}
      disabled={tasks.length === 0}
    >
      {copied ? 'Copié !' : 'Copier la liste'}
    </button>
  );
}
