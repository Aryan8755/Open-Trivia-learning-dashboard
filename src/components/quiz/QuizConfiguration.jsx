import { useEffect, useState } from 'react';
import { ArrowRight, RefreshCw } from 'lucide-react';
import { fetchCategories } from '../../services/triviaApi';
import {
  DEFAULT_CONFIG,
  DIFFICULTIES,
  QUESTION_COUNTS,
  QUESTION_TYPES,
  TIMER_OPTIONS,
} from '../../utils/quizHelpers';
import { decodeHtml } from '../../utils/decodeHtml';
import { cx } from '../../utils/cx';
import { Button, ErrorMessage, Spinner } from '../common';

const selectClasses =
  'w-full rounded-lg border border-line bg-surface px-3 py-2.5 text-sm text-ink transition-colors hover:border-slate-300 disabled:cursor-not-allowed disabled:text-muted';

function Field({ id, label, children, hint }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function RadioGroup({ legend, name, value, options, onChange, columns }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{legend}</legend>
      <div className={cx('grid gap-2', columns)}>
        {options.map((option) => (
          <label
            key={option.value || 'any'}
            className={cx(
              'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2.5 text-sm transition-colors',
              value === option.value
                ? 'border-primary bg-primary-soft font-medium text-primary'
                : 'border-line bg-surface text-ink hover:border-slate-300',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="h-3.5 w-3.5 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function QuizConfiguration({ onStart, submitting, error }) {
  const [values, setValues] = useState(DEFAULT_CONFIG);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;
    setCategoriesLoading(true);
    setCategoriesError('');

    fetchCategories()
      .then((list) => {
        if (!ignore) setCategories(list);
      })
      .catch((fetchError) => {
        if (!ignore) setCategoriesError(fetchError?.message || 'Could not load categories.');
      })
      .finally(() => {
        if (!ignore) setCategoriesLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const update = (patch) => setValues((previous) => ({ ...previous, ...patch }));

  const submit = () => {
    if (submitting) return;
    const categoryName =
      categories.find((category) => String(category.id) === values.category)?.name || 'Any Category';
    onStart({ ...values, categoryName });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submit();
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6 rounded-xl border border-line bg-surface p-5 sm:p-6">
      <Field id="category" label="Category">
        <select
          id="category"
          value={values.category}
          onChange={(event) => update({ category: event.target.value })}
          disabled={categoriesLoading}
          className={selectClasses}
        >
          <option value="">{categoriesLoading ? 'Loading categories…' : 'Any Category'}</option>
          {!categoriesLoading &&
            categories.map((category) => (
              <option key={category.id} value={String(category.id)}>
                {decodeHtml(category.name)}
              </option>
            ))}
        </select>
        {categoriesError && (
          <div className="mt-2 flex items-start justify-between gap-3 text-xs">
            <span className="text-error">Could not load categories. You can still play with any category.</span>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
            >
              <RefreshCw size={12} aria-hidden="true" />
              Retry
            </button>
          </div>
        )}
      </Field>

      <RadioGroup
        legend="Difficulty"
        name="difficulty"
        value={values.difficulty}
        options={DIFFICULTIES}
        onChange={(difficulty) => update({ difficulty })}
        columns="grid-cols-2 sm:grid-cols-4"
      />

      <RadioGroup
        legend="Question type"
        name="type"
        value={values.type}
        options={QUESTION_TYPES}
        onChange={(type) => update({ type })}
        columns="grid-cols-2 sm:grid-cols-3"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="amount" label="Number of questions">
          <select
            id="amount"
            value={values.amount}
            onChange={(event) => update({ amount: Number(event.target.value) })}
            className={selectClasses}
          >
            {QUESTION_COUNTS.map((count) => (
              <option key={count} value={count}>
                {count} questions
              </option>
            ))}
          </select>
        </Field>

        <Field id="time" label="Time per question">
          <select
            id="time"
            value={values.timePerQuestion}
            onChange={(event) => update({ timePerQuestion: Number(event.target.value) })}
            className={selectClasses}
          >
            {TIMER_OPTIONS.map((seconds) => (
              <option key={seconds} value={seconds}>
                {seconds} seconds
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="space-y-3 border-t border-line pt-5">
        {error && (
          <ErrorMessage title="Could not load your quiz" message={error} onRetry={submit} />
        )}
        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner />
              Loading questions…
            </>
          ) : (
            <>
              Start Quiz
              <ArrowRight size={16} aria-hidden="true" />
            </>
          )}
        </Button>
        <p className="text-center text-xs text-muted">
          Questions are fetched live from the Open Trivia Database.
        </p>
      </div>
    </form>
  );
}
