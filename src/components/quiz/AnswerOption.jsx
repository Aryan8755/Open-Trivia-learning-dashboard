import { CheckCircle2, XCircle } from 'lucide-react';
import { cx } from '../../utils/cx';

export default function AnswerOption({ answer, index, selectedIndex, correctAnswer, answered, onSelect }) {
  const isCorrect = answer === correctAnswer;
  const isSelected = selectedIndex === index;
  const letter = String.fromCharCode(65 + index);

  let stateClasses = 'border-line bg-surface hover:border-primary/40 hover:bg-primary-soft/30';
  let letterClasses =
    'border-line bg-background text-muted group-hover:border-primary/30 group-hover:text-primary';

  if (answered) {
    if (isCorrect) {
      stateClasses = 'border-success/35 bg-success-soft';
      letterClasses = 'border-success bg-success text-white';
    } else if (isSelected) {
      stateClasses = 'border-error/35 bg-error-soft';
      letterClasses = 'border-error bg-error text-white';
    } else {
      stateClasses = 'border-line bg-surface opacity-50';
    }
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      disabled={answered}
      aria-pressed={isSelected}
      className={cx(
        'group flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-sm transition-colors sm:text-[15px]',
        stateClasses,
        answered && 'cursor-default',
      )}
    >
      <span
        className={cx(
          'grid h-7 w-7 shrink-0 place-items-center rounded-md border text-xs font-semibold transition-colors',
          letterClasses,
        )}
        aria-hidden="true"
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1 leading-relaxed">{answer}</span>
      {answered && isCorrect && (
        <CheckCircle2
          size={18}
          className="animate-check-pop shrink-0 text-success"
          aria-label="Correct answer"
        />
      )}
      {answered && isSelected && !isCorrect && (
        <XCircle
          size={18}
          className="animate-check-pop shrink-0 text-error"
          aria-label="Your answer, incorrect"
        />
      )}
    </button>
  );
}
