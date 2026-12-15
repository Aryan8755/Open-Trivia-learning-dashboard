import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { EmptyState, buttonClasses } from '../common';
import { difficultyLabel, formatDate } from '../../utils/quizHelpers';

export default function RecentActivity({ history }) {
  const recent = history.slice(0, 4);

  return (
    <section aria-labelledby="recent-activity-heading" className="rounded-xl border border-line bg-surface">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h2 id="recent-activity-heading" className="text-[15px] font-semibold">
          Recent Activity
        </h2>
        {history.length > 0 && (
          <Link
            to="/history"
            className="group inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-primary-dark"
          >
            View all
            <ArrowRight
              size={14}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        )}
      </div>

      {recent.length === 0 ? (
        <EmptyState
          title="You haven't completed any quizzes yet."
          description="Your latest results will appear here after your first quiz."
          action={
            <Link to="/setup" className={buttonClasses({ size: 'sm' })}>
              Start Your First Quiz
            </Link>
          }
        />
      ) : (
        <ul className="divide-y divide-line">
          {recent.map((item) => (
            <li key={item.id} className="px-5 py-4 transition-colors hover:bg-background/70">
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{item.category}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {difficultyLabel(item.difficulty)} · {formatDate(item.date)}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold tabular-nums">
                    {item.correct}/{item.total}
                  </p>
                  <p className="text-xs tabular-nums text-muted">{item.accuracy}%</p>
                </div>
              </div>
              <div className="mt-3 h-0.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div
                  className="animate-bar-in h-full origin-left rounded-full bg-primary"
                  style={{ width: `${item.accuracy}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
