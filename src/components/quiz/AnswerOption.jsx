import { CheckCircle2, XCircle } from 'lucide-react';
import { cx } from '../../utils/cx';

export default function AnswerOption({ answer, index, selectedIndex, correctAnswer, answered, onSelect }) {
  const isCorrect = answer === correctAnswer;
  const isSelected = selectedIndex === index;

  let stateClasses = 'border-line bg-surface hover:border-primary/40 hover:bg-slate-50';
  if (answered) {
    if (isCorrect) {
      stateClasses = 'border-green-300 bg-success-soft';
    } else if (isSelected) {
      stateClasses = 'border-red-300 bg-error-soft';
    } else {
      stateClasses = 'border-line bg-surface opacity-60';
    }
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(index)}
      disabled={answered}
      aria-pressed={isSelected}
      className={cx(
        'flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3.5 text-left text-sm transition-colors sm:text-[15px]',
        stateClasses,
        answered && 'cursor-default',
      )}
    >
      <span className="leading-relaxed">{answer}</span>
      {answered && isCorrect && (
        <CheckCircle2 size={18} className="shrink-0 text-success" aria-label="Correct answer" />
      )}
      {answered && isSelected && !isCorrect && (
        <XCircle size={18} className="shrink-0 text-error" aria-label="Your answer, incorrect" />
      )}
    </button>
  );
}
