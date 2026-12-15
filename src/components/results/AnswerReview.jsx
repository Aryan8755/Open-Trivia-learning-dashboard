import { cx } from '../../utils/cx';

const statusStyles = {
  Correct: 'bg-success-soft text-success-ink',
  Incorrect: 'bg-error-soft text-error',
  Unanswered: 'bg-faint text-ink',
};

export default function AnswerReview({ questions, answers }) {
  return (
    <div className="mt-4 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
      {questions.map((question, index) => {
        const answer = answers[index];
        const selected =
          answer?.selectedIndex !== null && answer?.selectedIndex !== undefined
            ? question.answers[answer.selectedIndex]
            : null;
        const status = !answer || answer.selectedIndex === null
          ? 'Unanswered'
          : answer.isCorrect
            ? 'Correct'
            : 'Incorrect';

        return (
          <article key={`${question.question}-${index}`} className="p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-muted">Question {index + 1}</p>
              <span
                className={cx(
                  'rounded-full px-2.5 py-1 text-xs font-medium',
                  statusStyles[status],
                )}
              >
                {status}
              </span>
            </div>

            <p className="mt-2.5 text-[15px] font-medium leading-relaxed">{question.question}</p>

            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-muted">Your answer:</dt>
                <dd
                  className={cx(
                    selected === null
                      ? 'text-muted'
                      : status === 'Correct'
                        ? 'font-medium text-success-ink'
                        : 'font-medium text-error',
                  )}
                >
                  {selected ?? 'Not answered'}
                </dd>
              </div>
              {status !== 'Correct' && (
                <div className="flex flex-wrap gap-x-1.5">
                  <dt className="text-muted">Correct answer:</dt>
                  <dd className="font-medium text-success-ink">{question.correctAnswer}</dd>
                </div>
              )}
            </dl>
          </article>
        );
      })}
    </div>
  );
}
