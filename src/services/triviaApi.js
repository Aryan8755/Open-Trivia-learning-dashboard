import { normalizeQuestion } from '../utils/quizHelpers';

const BASE_URL = 'https://opentdb.com';

const RESPONSE_MESSAGES = {
  1: 'No questions matched those settings. Try another category, difficulty, or question type.',
  2: 'The trivia service rejected those settings. Please adjust them and try again.',
  3: 'Your trivia session was not found. Please try again.',
  4: 'You have used every available question for this setup. Try different settings.',
  5: 'The trivia service is busy (rate limit). Please wait a few seconds and try again.',
};

let categoriesCache = null;

async function request(path, params) {
  const query = params ? `?${params.toString()}` : '';
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}${query}`);
  } catch {
    throw new Error('Could not reach the trivia service. Check your connection and try again.');
  }

  if (!response.ok) {
    throw new Error(`The trivia service returned an error (${response.status}). Please try again.`);
  }

  try {
    return await response.json();
  } catch {
    throw new Error('The trivia service returned an invalid response. Please try again.');
  }
}

export async function fetchCategories() {
  if (categoriesCache) return categoriesCache;

  const data = await request('/api_category.php');
  if (!Array.isArray(data?.trivia_categories)) {
    throw new Error('Could not load categories. Please try again.');
  }

  categoriesCache = data.trivia_categories;
  return categoriesCache;
}

export async function fetchQuestions({ amount, category, difficulty, type }) {
  const params = new URLSearchParams({ amount: String(amount) });
  if (category) params.set('category', String(category));
  if (difficulty) params.set('difficulty', difficulty);
  if (type) params.set('type', type);

  const data = await request('/api.php', params);
  const code = data?.response_code;

  if (code !== 0) {
    throw new Error(RESPONSE_MESSAGES[code] ?? 'No questions were returned. Please try different settings.');
  }

  if (!Array.isArray(data.results) || data.results.length === 0) {
    throw new Error(RESPONSE_MESSAGES[1]);
  }

  return data.results.map(normalizeQuestion);
}
