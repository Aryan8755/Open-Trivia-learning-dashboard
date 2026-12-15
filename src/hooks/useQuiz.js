import { useContext } from 'react';
import { QuizContext } from '../contexts/QuizContext';

export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuiz must be used inside a QuizProvider.');
  }
  return context;
}
