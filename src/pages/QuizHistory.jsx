import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { Button, ConfirmationModal, EmptyState, buttonClasses } from '../components/common';
import { difficultyLabel, formatDate } from '../utils/quizHelpers';

export default function QuizHistory() {
  const { history, clearHistory } = useQuiz();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Quiz History</h1>
          <p className="mt-1.5 text-sm text-muted">Completed quizzes are saved on this device.</p>
        </div>
        {history.length > 0 && (
          <Button variant="dangerOutline" size="sm" onClick={() => setConfirmOpen(true)}>
            <Trash2 size={15} aria-hidden="true" />
            Clear History
          </Button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="rounded-xl border border-line bg-surface">
          <EmptyState
            title="No quiz history yet."
            description="Finish a quiz and your score will show up here."
            action={
              <Link to="/setup" className={buttonClasses()}>
                Start a Quiz
              </Link>
            }
          />
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="hidden grid-cols-12 gap-4 border-b border-line px-5 py-3 text-xs font-medium uppercase tracking-wide text-muted sm:grid">
            <span className="col-span-4">Category</span>
            <span className="col-span-2">Difficulty</span>
            <span className="col-span-1 text-center">Q</span>
            <span className="col-span-2 text-center">Score</span>
            <span className="col-span-1 text-right">%</span>
            <span className="col-span-2 text-right">Date</span>
          </div>

          <ul className="divide-y divide-line">
            {history.map((item) => (
              <li
                key={item.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3.5 sm:grid-cols-12 sm:gap-4 sm:px-5"
              >
                <div className="min-w-0 sm:col-span-4">
                  <p className="truncate text-sm font-medium">{item.category}</p>
                  <p className="mt-0.5 text-xs text-muted sm:hidden">
                    {difficultyLabel(item.difficulty)} · {item.total} questions
                  </p>
                </div>
                <span className="hidden text-sm text-muted sm:col-span-2 sm:block">
                  {difficultyLabel(item.difficulty)}
                </span>
                <span className="hidden text-center text-sm tabular-nums sm:col-span-1 sm:block">
                  {item.total}
                </span>
                <div className="text-right sm:col-span-2 sm:text-center">
                  <p className="text-sm font-medium tabular-nums">
                    {item.correct}/{item.total}
                  </p>
                  <p className="text-xs tabular-nums text-muted sm:hidden">{item.accuracy}%</p>
                </div>
                <span className="hidden text-right text-sm tabular-nums sm:col-span-1 sm:block">
                  {item.accuracy}%
                </span>
                <span className="col-span-2 text-xs text-muted sm:col-span-2 sm:text-right sm:text-sm">
                  {formatDate(item.date, true)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmationModal
        open={confirmOpen}
        title="Clear quiz history?"
        description="This removes every saved result from this device. This action cannot be undone."
        confirmLabel="Clear History"
        cancelLabel="Cancel"
        danger
        onConfirm={() => {
          clearHistory();
          setConfirmOpen(false);
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
