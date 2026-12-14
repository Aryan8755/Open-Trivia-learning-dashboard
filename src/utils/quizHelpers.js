import { decodeHtml } from './decodeHtml.js';
import { shuffleArray } from './shuffleArray.js';

export const DEFAULT_CONFIG = {
  category: '',
  categoryName: 'Any Category',
  difficulty: '',
  type: '',
  amount: 10,
  timePerQuestion: 15,
};

export const DIFFICULTIES = [
  { value: '', label: 'Any' },
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

export const QUESTION_TYPES = [
  { value: '', label: 'Any' },
  { value: 'multiple', label: 'Multiple Choice' },
  { value: 'boolean', label: 'True / False' },
];

export const QUESTION_COUNTS = [5, 10, 15, 20];
export const TIMER_OPTIONS = [10, 15, 20, 30];

/** Turn a raw OpenTDB question into the shape the UI uses. */
export function normalizeQuestion(raw) {
  const correctAnswer = decodeHtml(raw.correct_answer);
  return {
    question: decodeHtml(raw.question),
    correctAnswer,
    answers: shuffleArray([correctAnswer, ...raw.incorrect_answers.map(decodeHtml)]),
    category: decodeHtml(raw.category),
    difficulty: raw.difficulty,
    type: raw.type,
  };
}

export function difficultyLabel(value) {
  return DIFFICULTIES.find((item) => item.value === (value || ''))?.label ?? 'Any';
}

export function typeLabel(value) {
  return QUESTION_TYPES.find((item) => item.value === (value || ''))?.label ?? 'Any';
}

export function formatDate(value, includeTime = false) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(includeTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}

export function formatDuration(totalSeconds = 0) {
  const seconds = Math.max(0, Math.round(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0 ? `${minutes}m ${rest}s` : `${rest}s`;
}

export function getAccuracyMessage(accuracy) {
  if (accuracy >= 90) return 'Outstanding — you have mastered this round.';
  if (accuracy >= 70) return 'Great job — that is a strong result.';
  if (accuracy >= 50) return 'Not bad — keep practising and you will improve.';
  return 'Keep going — every quiz makes you a little sharper.';
}

export function getHistoryStats(history) {
  const list = Array.isArray(history) ? history : [];
  const totalQuestions = list.reduce((sum, item) => sum + (item.total || 0), 0);
  const averageScore = list.length
    ? Math.round(list.reduce((sum, item) => sum + (item.accuracy || 0), 0) / list.length)
    : 0;
  const bestScore = list.length ? Math.max(...list.map((item) => item.accuracy || 0)) : 0;

  return { quizzes: list.length, totalQuestions, averageScore, bestScore };
}

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
