import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useQuiz } from '../hooks/useQuiz';
import ResultSummary from '../components/results/ResultSummary';
import AnswerReview from '../components/results/AnswerReview';
import ResultActions from '../components/results/ResultActions';
import { getAccuracyMessage } from '../utils/quizHelpers';

export default function Results() {
  const {
    result: currentResult,
    questions: currentQuestions,
    answers: currentAnswers,
    startQuiz,
  } = useQuiz();
  const navigate = useNavigate();
  // Snapshot lets the page stay stable while a retake replaces the live quiz state.
  const [{ result, questions, answers }] = useState({
    result: currentResult,
    questions: currentQuestions,
    answers: currentAnswers,
  });
  const [retaking, setRetaking] = useState(false);
  const [retakeError, setRetakeError] = useState('');

  if (!result) {
    return <Navigate to="/" replace />;
  }

  const handleRetake = async () => {
    setRetaking(true);
    setRetakeError('');
    const response = await startQuiz(result.config);
    setRetaking(false);
    if (response.ok) {
      navigate('/quiz');
    } else {
      setRetakeError(response.error || 'Could not start the quiz. Please try again.');
    }
  };

  const handleNewQuiz = () => {
    navigate('/setup');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 sm:space-y-10">
      <header>
        <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">Quiz complete</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">
          {getAccuracyMessage(result.accuracy)}
        </p>
      </header>

      <ResultSummary result={result} answers={answers} />

      <section aria-labelledby="review-heading">
        <h2 id="review-heading" className="text-lg font-semibold">
          Answer review
        </h2>
        <AnswerReview questions={questions} answers={answers} />
      </section>

      <ResultActions
        onRetake={handleRetake}
        onNewQuiz={handleNewQuiz}
        retaking={retaking}
        error={retakeError}
      />
    </div>
  );
}
