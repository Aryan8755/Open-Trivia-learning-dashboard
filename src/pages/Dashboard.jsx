import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { getHistoryStats } from '../utils/quizHelpers';
import { cx } from '../utils/cx';
import RecentActivity from '../components/dashboard/RecentActivity';
import { buttonClasses } from '../components/common';

function RecordRow({ label, value, accent }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-3 last:pb-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd
        className={cx(
          'text-lg font-semibold tabular-nums tracking-tight',
          accent && 'text-primary',
        )}
      >
        {value}
      </dd>
    </div>
  );
}

export default function Dashboard() {
  const { history } = useQuiz();
  const stats = getHistoryStats(history);

  return (
    <div className="space-y-12 sm:space-y-16">
      <section className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(18rem,0.7fr)] lg:items-end">
        <div>
          <h1 className="max-w-[11ch] text-balance text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
            Test Your Knowledge
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
            Challenge yourself with interesting questions across different categories.
          </p>
          <Link
            to="/setup"
            className={buttonClasses({ size: 'lg', className: 'group mt-8 w-full sm:w-auto' })}
          >
            Start Quiz
            <ArrowRight
              size={16}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <aside
          aria-labelledby="record-heading"
          className="border-y border-line py-5 lg:rounded-xl lg:border lg:bg-surface lg:p-6"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="record-heading" className="text-sm font-semibold">
              Your record
            </h2>
            <span className="text-xs text-muted">All time</span>
          </div>
          <dl className="mt-3 divide-y divide-line">
            <RecordRow label="Quizzes completed" value={stats.quizzes} />
            <RecordRow label="Questions played" value={stats.totalQuestions} />
            <RecordRow label="Average score" value={`${stats.averageScore}%`} />
            <RecordRow label="Best score" value={`${stats.bestScore}%`} accent />
          </dl>
        </aside>
      </section>

      <RecentActivity history={history} />
    </div>
  );
}
