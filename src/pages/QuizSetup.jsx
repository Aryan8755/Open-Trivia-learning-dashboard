import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import QuizConfiguration from '../components/quiz/QuizConfiguration';

export default function QuizSetup() {
  const { startQuiz, status, error, resetQuiz } = useQuiz();
  const navigate = useNavigate();
  const submitting = status === 'loading';

  // Entering setup always abandons any previous quiz state.
  useEffect(() => {
    resetQuiz();
  }, [resetQuiz]);

  const handleStart = async (config) => {
    const response = await startQuiz(config);
    if (response.ok) navigate('/quiz');
  };

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Dashboard
      </Link>

      <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Set up your quiz</h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted sm:text-base">
        Choose your preferences, then test your knowledge.
      </p>

      <QuizConfiguration
        onStart={handleStart}
        submitting={submitting}
        error={status === 'error' ? error : ''}
      />
    </div>
  );
}
