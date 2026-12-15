import { cx } from '../../utils/cx';

export default function QuizTimer({ remaining }) {
  const seconds = Math.max(0, remaining);
  const warning = seconds <= 5;

  return (
    <div
      role="timer"
      aria-label={`${seconds} seconds remaining`}
      className={cx(
        'inline-flex items-baseline gap-0.5 text-sm font-medium tabular-nums transition-colors',
        warning ? 'text-error' : 'text-muted',
      )}
    >
      <span className={cx('text-lg', warning ? 'text-error' : 'text-ink')}>{seconds}</span>
      <span>s</span>
    </div>
  );
}
