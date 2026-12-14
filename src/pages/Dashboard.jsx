import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { getHistoryStats } from '../utils/quizHelpers';
import StatsCard from '../components/dashboard/StatsCard';
import RecentActivity from '../components/dashboard/RecentActivity';
import { buttonClasses } from '../components/common';

export default function Dashboard() {
  const { history } = useQuiz();
  const stats = getHistoryStats(history);

  return (
    <div className="space-y-8 sm:space-y-10">
      <section className="rounded-xl border border-line bg-surface p-6 sm:p-10">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Test Your Knowledge</h1>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
          Challenge yourself with interesting questions across different categories.
        </p>
        <Link to="/setup" className={buttonClasses({ size: 'lg', className: 'mt-6 w-full sm:w-auto' })}>
          Start Quiz
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          Your quiz statistics
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatsCard label="Quizzes Completed" value={stats.quizzes} />
          <StatsCard label="Total Questions" value={stats.totalQuestions} />
          <StatsCard label="Average Score" value={stats.averageScore} suffix="%" />
          <StatsCard label="Best Score" value={stats.bestScore} suffix="%" />
        </div>
      </section>

      <RecentActivity history={history} />
    </div>
  );
}
