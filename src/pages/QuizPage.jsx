import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, LogOut } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { useTimer } from '../hooks/useTimer';
import QuizTimer from '../components/quiz/QuizTimer';
import QuizProgress from '../components/quiz/QuizProgress';
import QuestionCard from '../components/quiz/QuestionCard';
import { Button, ConfirmationModal } from '../components/common';

export default function QuizPage() {
  const {
    status,
    config,
    questions,
    currentIndex,
    currentQuestion,
    currentAnswer,
    isLastQuestion,
    submitAnswer,
    nextQuestion,
    resetQuiz,
  } = useQuiz();
  const [confirmExit, setConfirmExit] = useState(false);
  const [exiting, setExiting] = useState(false);
  const advanceTimer = useRef(null);

  const duration = config?.timePerQuestion ?? 15;
  const answered = Boolean(currentAnswer);

  const remaining = useTimer({
    duration,
    resetKey: currentIndex,
    running: status === 'active' && Boolean(currentQuestion) && !answered,
    onExpire: () => {
      submitAnswer(null, duration);
      advanceTimer.current = window.setTimeout(() => nextQuestion(), 900);
    },
  });

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  useEffect(() => {
    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, []);

  if (exiting) return <Navigate to="/" replace />;
  if (status === 'finished') return <Navigate to="/results" replace />;
  if (status !== 'active' || !currentQuestion) return <Navigate to="/setup" replace />;

  const goToNext = () => {
    window.clearTimeout(advanceTimer.current);
    nextQuestion();
  };

  const openExit = () => {
    window.clearTimeout(advanceTimer.current);
    setConfirmExit(true);
  };

  const exitQuiz = () => {
    setConfirmExit(false);
    setExiting(true);
    resetQuiz();
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-5 flex items-center justify-between gap-3">
        <QuizTimer remaining={remaining} />
        <Button variant="ghost" size="sm" onClick={openExit}>
          <LogOut size={15} aria-hidden="true" />
          Exit Quiz
        </Button>
      </div>

      <QuizProgress current={currentIndex + 1} total={questions.length} />

      <div className="mt-4">
        <QuestionCard
          question={currentQuestion}
          selectedIndex={currentAnswer?.selectedIndex ?? null}
          answered={answered}
          onSelect={(index) => submitAnswer(index, duration - remaining)}
        />
      </div>

      <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted" aria-live="polite">
          {answered ? 'Answer recorded.' : 'Choose one answer.'}
        </p>
        <Button onClick={goToNext} disabled={!answered} className="w-full sm:w-auto">
          {isLastQuestion ? 'See Results' : 'Next Question'}
          <ArrowRight size={16} aria-hidden="true" />
        </Button>
      </div>

      <ConfirmationModal
        open={confirmExit}
        title="Exit this quiz?"
        description="Your progress in this quiz will be lost. Only completed quizzes are saved to your history."
        confirmLabel="Exit Quiz"
        cancelLabel="Keep Playing"
        danger
        onConfirm={exitQuiz}
        onCancel={() => setConfirmExit(false)}
      />
    </div>
  );
}
