import { useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ArrowRight, LogOut } from 'lucide-react';
import { useQuiz } from '../hooks/useQuiz';
import { useTimer } from '../hooks/useTimer';
import QuizTimer from '../components/quiz/QuizTimer';
import QuizProgress from '../components/quiz/QuizProgress';
import QuestionCard from '../components/quiz/QuestionCard';
import { Button, ConfirmationModal } from '../components/common';

const ANSWER_KEYS = ['A', 'B', 'C', 'D'];
const NUMBER_KEYS = ['1', '2', '3', '4'];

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
    running: status === 'active' && Boolean(currentQuestion) && !answered && !confirmExit,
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

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (status !== 'active' || answered || confirmExit) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      const target = event.target;
      if (
        target instanceof HTMLElement &&
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
      ) {
        return;
      }

      const letterIndex = ANSWER_KEYS.indexOf(event.key.toUpperCase());
      const numberIndex = NUMBER_KEYS.indexOf(event.key);
      const index = letterIndex >= 0 ? letterIndex : numberIndex;

      if (index >= 0 && currentQuestion && index < currentQuestion.answers.length) {
        event.preventDefault();
        submitAnswer(index, duration - remaining);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [status, answered, confirmExit, currentQuestion, submitAnswer, duration, remaining]);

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
      <div className="mb-3 flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          Question <span className="font-medium text-ink">{currentIndex + 1}</span> of{' '}
          {questions.length}
        </p>
        <div className="flex items-center gap-3">
          <QuizTimer remaining={remaining} />
          <Button variant="ghost" size="sm" onClick={openExit} className="-mr-2">
            <LogOut size={15} aria-hidden="true" />
            Exit Quiz
          </Button>
        </div>
      </div>

      <QuizProgress current={currentIndex + 1} total={questions.length} />

      <div key={currentIndex} className="animate-question-in mt-5">
        <QuestionCard
          question={currentQuestion}
          selectedIndex={currentAnswer?.selectedIndex ?? null}
          answered={answered}
          onSelect={(index) => submitAnswer(index, duration - remaining)}
          remaining={remaining}
          duration={duration}
        />
      </div>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted" aria-live="polite">
          {answered ? (
            'Answer recorded.'
          ) : (
            <>
              Choose an answer<span className="hidden sm:inline">, or press A–D</span>.
            </>
          )}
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
