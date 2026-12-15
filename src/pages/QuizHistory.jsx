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
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Quiz History</h1>
          <p className="mt-2 text-sm text-muted">Completed quizzes are saved on this device.</p>
        </div>
        {history.length > 0 && (
          <Button variant="dangerGhost" size="sm" onClick={() => setConfirmOpen(true)}>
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
          <div
            className="hidden grid-cols-12 gap-4 border-b border-line px-5 py-3 text-[11px] font-medium uppercase tracking-[0.08em] text-muted lg:grid"
            aria-hidden="true"
          >
            <span className="col-span-4">Category</span>
            <span className="col-span-2">Difficulty</span>
            <span className="col-span-1 text-center">Q</span>
            <span className="col-span-2 text-center">Score</span>
            <span className="col-span-1 text-right">%</span>
            <span className="col-span-2 text-right">Date</span>
          </div>

          <ul className="divide-y divide-line">
            {history.map((item) => {
              const fullDate = formatDate(item.date, true);
              return (
                <li
                  key={item.id}
                  aria-label={`${item.category}, ${difficultyLabel(item.difficulty)}, ${item.correct} of ${item.total} correct, ${item.accuracy} percent, ${fullDate}`}
                  className="grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-4 transition-colors hover:bg-background/70 lg:grid-cols-12 lg:gap-4 lg:px-5"
                >
                  <div className="min-w-0 lg:col-span-4">
                    <p className="truncate text-sm font-medium">{item.category}</p>
                    <p className="mt-0.5 text-xs text-muted lg:hidden">
                      {difficultyLabel(item.difficulty)} · {item.total} questions
                    </p>
                  </div>
                  <span className="hidden text-sm text-muted lg:col-span-2 lg:block">
                    {difficultyLabel(item.difficulty)}
                  </span>
                  <span className="hidden text-center text-sm tabular-nums lg:col-span-1 lg:block">
                    {item.total}
                  </span>
                  <p className="text-right text-sm font-medium tabular-nums lg:col-span-2 lg:text-center">
                    {item.correct}/{item.total}
                  </p>
                  <span className="hidden text-right text-sm tabular-nums lg:col-span-1 lg:block">
                    {item.accuracy}%
                  </span>
                  <span className="col-span-2 whitespace-nowrap text-xs text-muted lg:col-span-2 lg:text-right lg:text-sm">
                    {formatDate(item.date)}
                  </span>
                  <div className="col-span-2 mt-1 flex items-center gap-3 lg:hidden">
                    <div className="h-1 flex-1 overflow-hidden rounded-full bg-line">
                      <div
                        className="animate-bar-in h-full origin-left rounded-full bg-primary"
                        style={{ width: `${item.accuracy}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-muted">{item.accuracy}%</span>
                  </div>
                </li>
              );
            })}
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
