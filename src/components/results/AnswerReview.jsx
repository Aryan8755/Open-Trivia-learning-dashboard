import { cx } from '../../utils/cx';

const statusStyles = {
  Correct: 'bg-success-soft text-success',
  Incorrect: 'bg-error-soft text-error',
  Unanswered: 'bg-slate-100 text-muted',
};

export default function AnswerReview({ questions, answers }) {
  return (
    <div className="mt-4 space-y-3">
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
          <article
            key={`${question.question}-${index}`}
            className="rounded-xl border border-line bg-surface p-4 sm:p-5"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wide text-muted">
                Question {index + 1}
              </p>
              <span className={cx('rounded-full px-2 py-0.5 text-xs font-medium', statusStyles[status])}>
                {status}
              </span>
            </div>

            <p className="mt-2 text-sm font-medium leading-relaxed">{question.question}</p>

            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-muted">Your answer:</dt>
                <dd
                  className={cx(
                    selected === null
                      ? 'text-muted'
                      : status === 'Correct'
                        ? 'font-medium text-success'
                        : 'font-medium text-error',
                  )}
                >
                  {selected ?? 'Not answered'}
                </dd>
              </div>
              <div className="flex flex-wrap gap-x-1.5">
                <dt className="text-muted">Correct answer:</dt>
                <dd className="font-medium text-success">{question.correctAnswer}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </div>
  );
}
