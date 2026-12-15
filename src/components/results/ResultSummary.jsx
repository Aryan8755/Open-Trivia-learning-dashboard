import { formatDuration } from '../../utils/quizHelpers';
import { cx } from '../../utils/cx';

const segmentStyles = {
  correct: 'bg-success',
  incorrect: 'bg-error',
  unanswered: 'bg-line',
};

function Stat({ label, value, tone }) {
  return (
    <div>
      <dt className="flex items-center gap-1.5 text-xs text-muted">
        {tone && (
          <span
            className={cx(
              'h-1.5 w-1.5 rounded-full',
              tone === 'success' ? 'bg-success' : tone === 'error' ? 'bg-error' : 'bg-line-strong',
            )}
            aria-hidden="true"
          />
        )}
        {label}
      </dt>
      <dd
        className={cx(
          'mt-1 text-base font-semibold tabular-nums',
          tone === 'success' && 'text-success-ink',
          tone === 'error' && 'text-error',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export default function ResultSummary({ result, answers }) {
  const segments = Array.isArray(answers) ? answers : [];

  return (
    <section className="rounded-xl border border-line bg-surface p-5 sm:p-6" aria-label="Quiz summary">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-muted">Your score</h2>
        <p className="text-sm font-medium tabular-nums text-primary">{result.accuracy}% accuracy</p>
      </div>

      <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] tabular-nums sm:text-3xl">
        {result.correct} <span className="font-normal text-muted">of {result.total} correct</span>
      </p>

      {segments.length > 0 && (
        <>
          <div className="mt-4 flex gap-1" aria-hidden="true">
            {segments.map((answer, index) => {
              const status =
                answer.selectedIndex === null
                  ? 'unanswered'
                  : answer.isCorrect
                    ? 'correct'
                    : 'incorrect';
              return (
                <span
                  key={index}
                  className={cx(
                    'animate-segment-in h-2 flex-1 origin-left rounded-full',
                    segmentStyles[status],
                  )}
                  style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
                />
              );
            })}
          </div>
          <p className="sr-only">
            {result.correct} correct, {result.incorrect} incorrect, {result.unanswered} unanswered.
          </p>
        </>
      )}

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-4 border-t border-line pt-4 sm:grid-cols-4">
        <Stat label="Correct" value={result.correct} tone="success" />
        <Stat label="Incorrect" value={result.incorrect} tone="error" />
        <Stat label="Unanswered" value={result.unanswered} tone="neutral" />
        <Stat label="Time taken" value={formatDuration(result.timeTaken)} />
      </dl>
    </section>
  );
}
