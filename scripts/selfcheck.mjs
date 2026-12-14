import assert from 'node:assert/strict';
import { shuffleArray } from '../src/utils/shuffleArray.js';
import {
  createId,
  difficultyLabel,
  formatDate,
  formatDuration,
  getAccuracyMessage,
  getHistoryStats,
  normalizeQuestion,
  typeLabel,
} from '../src/utils/quizHelpers.js';

// shuffleArray keeps every item, does not mutate the input, and preserves length.
const source = [1, 2, 3, 4, 5];
const shuffled = shuffleArray(source);
assert.deepEqual(source, [1, 2, 3, 4, 5]);
assert.deepEqual([...shuffled].sort(), [1, 2, 3, 4, 5]);
assert.equal(shuffled.length, source.length);

// normalizeQuestion builds one answer per option and keeps the correct one.
const normalized = normalizeQuestion({
  question: 'Q &amp; A',
  correct_answer: 'Right',
  incorrect_answers: ['Wrong A', 'Wrong B', 'Wrong C'],
  category: 'Science &amp; Nature',
  difficulty: 'easy',
  type: 'multiple',
});
assert.equal(normalized.answers.length, 4);
assert.ok(normalized.answers.includes('Right'));
assert.equal(normalized.difficulty, 'easy');

// Labels and formatting.
assert.equal(difficultyLabel(''), 'Any');
assert.equal(difficultyLabel('hard'), 'Hard');
assert.equal(typeLabel('boolean'), 'True / False');
assert.equal(formatDuration(0), '0s');
assert.equal(formatDuration(75), '1m 15s');
assert.equal(formatDate('not-a-date'), '—');

// History stats.
assert.deepEqual(getHistoryStats([]), {
  quizzes: 0,
  totalQuestions: 0,
  averageScore: 0,
  bestScore: 0,
});
assert.deepEqual(
  getHistoryStats([
    { total: 10, accuracy: 80 },
    { total: 5, accuracy: 60 },
  ]),
  { quizzes: 2, totalQuestions: 15, averageScore: 70, bestScore: 80 },
);

// Performance copy thresholds and unique ids.
assert.match(getAccuracyMessage(90), /Outstanding/);
assert.match(getAccuracyMessage(70), /Great job/);
assert.match(getAccuracyMessage(50), /Not bad/);
assert.match(getAccuracyMessage(10), /Keep going/);
assert.notEqual(createId(), createId());

console.log('Self-check passed: utils behave as expected.');
