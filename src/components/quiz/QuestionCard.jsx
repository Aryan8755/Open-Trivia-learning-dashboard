import { CheckCircle2, XCircle } from 'lucide-react';
import AnswerOption from './AnswerOption';
import { cx } from '../../utils/cx';

export default function QuestionCard({
  question,
  selectedIndex,
  answered,
  onSelect,
  remaining,
  duration,
}) {
  const timedOut = answered && selectedIndex === null;
  const isCorrect =
    answered && selectedIndex !== null && question.answers[selectedIndex] === question.correctAnswer;
  const remainingRatio =
    duration > 0 ? Math.min(1, Math.max(0, remaining / duration)) : 0;
  const warning = remaining <= 5;

  return (
    <section
      className="relative overflow-hidden rounded-xl border border-line bg-surface p-5 pt-6 sm:p-7 sm:pt-8"
      aria-labelledby="question-text"
    >
      <div className="absolute inset-x-0 top-0 h-0.5 bg-line" aria-hidden="true">
        <div
          className={cx(
            'h-full origin-left transition-transform duration-200 ease-linear',
            warning ? 'bg-error' : 'bg-primary',
          )}
          style={{ transform: `scaleX(${remainingRatio})` }}
        />
      </div>

      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
        <span className="font-medium text-primary">{question.category}</span>
        <span className="h-1 w-1 rounded-full bg-line-strong" aria-hidden="true" />
        <span className="capitalize text-muted">{question.difficulty}</span>
      </div>

      <h1
        id="question-text"
        className="mt-3 text-xl font-semibold leading-snug tracking-[-0.01em] sm:text-2xl"
      >
        {question.question}
      </h1>

      <div className="mt-6 space-y-2.5" role="group" aria-labelledby="question-text">
        {question.answers.map((answer, index) => (
          <AnswerOption
            key={`${answer}-${index}`}
            answer={answer}
            index={index}
            selectedIndex={selectedIndex}
            correctAnswer={question.correctAnswer}
            answered={answered}
            onSelect={onSelect}
          />
        ))}
      </div>

      {answered && (
        <p
          role="status"
          className={cx(
            'mt-5 flex animate-rise-in items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed',
            timedOut || !isCorrect
              ? 'border-error/20 bg-error-soft text-error'
              : 'border-success/20 bg-success-soft text-success-ink',
          )}
        >
          {timedOut || !isCorrect ? (
            <XCircle size={16} className="animate-check-pop mt-0.5 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} className="animate-check-pop mt-0.5 shrink-0" aria-hidden="true" />
          )}
          <span>
            {timedOut
              ? `Time's up. The correct answer is ${question.correctAnswer}.`
              : isCorrect
                ? 'Correct!'
                : `Incorrect. The correct answer is ${question.correctAnswer}.`}
          </span>
        </p>
      )}
    </section>
  );
}
