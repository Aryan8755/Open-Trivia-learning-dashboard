const textarea = typeof document !== 'undefined' ? document.createElement('textarea') : null;

/** Decode HTML entities such as &quot; and &amp; returned by the trivia API. */
export function decodeHtml(value) {
  if (!value) return '';
  if (!textarea) return String(value);
  textarea.innerHTML = String(value);
  return textarea.value;
}
