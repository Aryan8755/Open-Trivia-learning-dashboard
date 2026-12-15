import { createContext, useCallback, useEffect, useMemo, useReducer } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { fetchQuestions } from '../services/triviaApi';
import { createId } from '../utils/quizHelpers';

export const QuizContext = createContext(null);

const HISTORY_KEY = 'opentrivia:history';
const HISTORY_LIMIT = 50;
const EMPTY_HISTORY = [];

const initialState = {
  status: 'idle',
  config: null,
  questions: [],
  currentIndex: 0,
  answers: [],
  result: null,
  error: null,
};

function finishQuiz(state) {
  const total = state.questions.length;
  const answers = state.questions.map(
    (_, index) => state.answers[index] ?? { selectedIndex: null, isCorrect: false, timeSpent: 0 },
  );
  const correct = answers.filter((answer) => answer.isCorrect).length;
  const unanswered = answers.filter((answer) => answer.selectedIndex === null).length;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

  return {
    ...state,
    status: 'finished',
    answers,
    result: {
      id: createId(),
      category: state.config?.categoryName || 'Any Category',
      difficulty: state.config?.difficulty || '',
      type: state.config?.type || '',
      total,
      correct,
      incorrect: total - correct - unanswered,
      unanswered,
      accuracy,
      timeTaken: answers.reduce((sum, answer) => sum + (answer.timeSpent || 0), 0),
      date: new Date().toISOString(),
      config: state.config,
    },
  };
}

function quizReducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, status: 'loading', config: action.config, error: null };

    case 'LOADED':
      return {
        ...state,
        status: 'active',
        questions: action.questions,
        currentIndex: 0,
        answers: [],
        result: null,
        error: null,
      };

    case 'FAILED':
      return { ...state, status: 'error', error: action.error };

    case 'ANSWER': {
      if (state.status !== 'active') return state;
      if (state.answers[state.currentIndex]) return state;

      const question = state.questions[state.currentIndex];
      if (!question) return state;

      const selectedIndex = Number.isInteger(action.selectedIndex) ? action.selectedIndex : null;
      const answers = [...state.answers];
      answers[state.currentIndex] = {
        selectedIndex,
        isCorrect: selectedIndex !== null && question.answers[selectedIndex] === question.correctAnswer,
        timeSpent: Math.max(0, action.timeSpent || 0),
      };
      return { ...state, answers };
    }

    case 'NEXT': {
      if (state.status !== 'active' || !state.answers[state.currentIndex]) return state;
      if (state.currentIndex < state.questions.length - 1) {
        return { ...state, currentIndex: state.currentIndex + 1 };
      }
      return finishQuiz(state);
    }

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

export function QuizProvider({ children }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);
  const [storedHistory, setStoredHistory] = useLocalStorage(HISTORY_KEY, EMPTY_HISTORY);
  const history = Array.isArray(storedHistory) ? storedHistory : EMPTY_HISTORY;

  const startQuiz = useCallback(async (config) => {
    dispatch({ type: 'START', config });
    try {
      const questions = await fetchQuestions(config);
      dispatch({ type: 'LOADED', questions });
      return { ok: true };
    } catch (error) {
      const message = error?.message || 'Something went wrong while loading questions.';
      dispatch({ type: 'FAILED', error: message });
      return { ok: false, error: message };
    }
  }, []);

  // Persist each finished quiz exactly once, newest first, capped for localStorage.
  useEffect(() => {
    if (state.status !== 'finished' || !state.result) return;
    const { result } = state;

    setStoredHistory((previous) => {
      const list = Array.isArray(previous) ? previous : [];
      if (list.some((item) => item.id === result.id)) return list;
      return [result, ...list].slice(0, HISTORY_LIMIT);
    });
  }, [state.status, state.result, setStoredHistory]);

  const submitAnswer = useCallback((selectedIndex, timeSpent) => {
    dispatch({ type: 'ANSWER', selectedIndex, timeSpent });
  }, []);

  const nextQuestion = useCallback(() => dispatch({ type: 'NEXT' }), []);
  const resetQuiz = useCallback(() => dispatch({ type: 'RESET' }), []);
  const clearHistory = useCallback(() => setStoredHistory([]), [setStoredHistory]);

  const value = useMemo(
    () => ({
      ...state,
      history,
      currentQuestion: state.questions[state.currentIndex] ?? null,
      currentAnswer: state.answers[state.currentIndex] ?? null,
      isLastQuestion: state.currentIndex === state.questions.length - 1,
      startQuiz,
      submitAnswer,
      nextQuestion,
      resetQuiz,
      clearHistory,
    }),
    [state, history, startQuiz, submitAnswer, nextQuestion, resetQuiz, clearHistory],
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}
