import AnswerOption from './AnswerOption';
import { cx } from '../../utils/cx';

export default function QuestionCard({ question, selectedIndex, answered, onSelect }) {
  const timedOut = answered && selectedIndex === null;
  const isCorrect =
    answered && selectedIndex !== null && question.answers[selectedIndex] === question.correctAnswer;

  return (
    <section className="rounded-xl border border-line bg-surface p-5 sm:p-6" aria-labelledby="question-text">
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
        <span className="font-medium text-primary">{question.category}</span>
        <span className="h-1 w-1 rounded-full bg-slate-300" aria-hidden="true" />
        <span className="capitalize text-muted">{question.difficulty}</span>
      </div>

      <h1
        id="question-text"
        className="mt-3 text-lg font-semibold leading-relaxed tracking-tight sm:text-xl"
      >
        {question.question}
      </h1>

      <div className="mt-5 space-y-2.5" role="group" aria-labelledby="question-text">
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
            'mt-4 text-sm leading-relaxed',
            timedOut || !isCorrect ? 'text-error' : 'text-success',
          )}
        >
          {timedOut
            ? `Time's up. The correct answer is ${question.correctAnswer}.`
            : isCorrect
              ? 'Correct!'
              : `Incorrect. The correct answer is ${question.correctAnswer}.`}
        </p>
      )}
    </section>
  );
}
