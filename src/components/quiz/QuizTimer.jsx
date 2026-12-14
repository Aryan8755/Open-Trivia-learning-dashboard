import { Clock } from 'lucide-react';
import { cx } from '../../utils/cx';

export default function QuizTimer({ remaining }) {
  const warning = remaining <= 5;

  return (
    <div
      role="timer"
      aria-label={`${remaining} seconds remaining`}
      className={cx(
        'inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium tabular-nums transition-colors',
        warning ? 'border-red-200 bg-error-soft text-error' : 'border-line bg-surface text-ink',
      )}
    >
      <Clock size={15} className={warning ? 'text-error' : 'text-muted'} aria-hidden="true" />
      <span>{Math.max(0, remaining)}s</span>
    </div>
  );
}
