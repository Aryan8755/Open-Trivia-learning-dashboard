import { formatDuration } from '../../utils/quizHelpers';
import { cx } from '../../utils/cx';

function Stat({ label, value, tone }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-muted">{label}</dt>
      <dd
        className={cx(
          'mt-1 text-lg font-semibold tabular-nums',
          tone === 'success' && 'text-success',
          tone === 'error' && 'text-error',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export default function ResultSummary({ result }) {
  return (
    <section className="rounded-xl border border-line bg-surface p-5 sm:p-6" aria-label="Quiz summary">
      <div className="flex flex-wrap items-end gap-x-3 gap-y-2 border-b border-line pb-5">
        <div>
          <p className="text-sm text-muted">Your score</p>
          <p className="mt-1 text-4xl font-semibold tabular-nums">
            {result.correct}
            <span className="text-2xl font-medium text-muted">/{result.total}</span>
          </p>
        </div>
        <span className="mb-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
          {result.accuracy}% accuracy
        </span>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        <Stat label="Correct" value={result.correct} tone="success" />
        <Stat label="Incorrect" value={result.incorrect} tone="error" />
        <Stat label="Unanswered" value={result.unanswered} />
        <Stat label="Accuracy" value={`${result.accuracy}%`} />
        <Stat label="Time taken" value={formatDuration(result.timeTaken)} />
        <Stat label="Questions" value={result.total} />
      </dl>
    </section>
  );
}
