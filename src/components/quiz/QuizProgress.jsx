import { cx } from '../../utils/cx';

export default function QuizProgress({ current, total }) {
  return (
    <div
      className="flex gap-1"
      role="progressbar"
      aria-label="Quiz progress"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          className={cx(
            'h-1 flex-1 rounded-full transition-colors duration-200',
            index < current ? 'bg-primary' : 'bg-line',
          )}
        />
      ))}
    </div>
  );
}
