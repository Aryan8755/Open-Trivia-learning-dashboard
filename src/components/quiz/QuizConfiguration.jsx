import { useEffect, useState } from 'react';
import { ArrowRight, ChevronDown, RefreshCw } from 'lucide-react';
import { fetchCategories } from '../../services/triviaApi';
import {
  DEFAULT_CONFIG,
  DIFFICULTIES,
  QUESTION_COUNTS,
  QUESTION_TYPES,
  TIMER_OPTIONS,
  difficultyLabel,
  typeLabel,
} from '../../utils/quizHelpers';
import { decodeHtml } from '../../utils/decodeHtml';
import { cx } from '../../utils/cx';
import { Button, ErrorMessage, Spinner } from '../common';

const selectClasses =
  'w-full appearance-none rounded-lg border border-line bg-surface px-3.5 py-3 pr-10 text-sm text-ink transition-colors hover:border-line-strong disabled:cursor-not-allowed disabled:text-muted';

const legendClasses = 'mb-2 block text-[11px] font-medium uppercase tracking-[0.08em] text-muted';

function Field({ id, label, children, hint }) {
  return (
    <div>
      <label htmlFor={id} className={legendClasses}>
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
      <legend className={legendClasses}>{legend}</legend>
      <div className={cx('grid gap-2', columns)}>
        {options.map((option) => (
          <label
            key={option.value || 'any'}
            className={cx(
              'flex cursor-pointer items-center gap-2.5 rounded-lg border px-3.5 py-3 text-sm transition-colors',
              value === option.value
                ? 'border-primary bg-primary-soft font-medium text-primary'
                : 'border-line bg-surface text-ink hover:border-line-strong',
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

function SegmentedGroup({ legend, name, value, options, onChange, format }) {
  return (
    <fieldset>
      <legend className={legendClasses}>{legend}</legend>
      <div className="grid grid-cols-4 gap-1 rounded-lg border border-line bg-background p-1">
        {options.map((option) => {
          const active = value === option;
          return (
            <label
              key={option}
              className={cx(
                'cursor-pointer rounded-md px-2 py-2 text-center text-sm font-medium tabular-nums transition-colors focus-within:ring-2 focus-within:ring-primary/40',
                active
                  ? 'bg-surface text-primary ring-1 ring-line'
                  : 'text-muted hover:text-ink',
              )}
            >
              <input
                type="radio"
                name={name}
                value={option}
                checked={active}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              {format(option)}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2.5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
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

  const selectedCategory = categories.find(
    (category) => String(category.id) === values.category,
  )?.name;

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <form
        id="quiz-form"
        onSubmit={handleSubmit}
        className="space-y-7 rounded-xl border border-line bg-surface p-5 sm:p-7"
      >
        <Field id="category" label="Category">
          <div className="relative">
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
            <ChevronDown
              size={16}
              className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>
          {categoriesError && (
            <div className="mt-2 flex items-start justify-between gap-3 text-xs">
              <span className="text-error">
                Could not load categories. You can still play with any category.
              </span>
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
          columns="grid-cols-1 sm:grid-cols-3"
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <SegmentedGroup
            legend="Number of questions"
            name="amount"
            value={values.amount}
            options={QUESTION_COUNTS}
            onChange={(amount) => update({ amount })}
            format={(count) => count}
          />
          <SegmentedGroup
            legend="Time per question"
            name="time"
            value={values.timePerQuestion}
            options={TIMER_OPTIONS}
            onChange={(timePerQuestion) => update({ timePerQuestion })}
            format={(seconds) => `${seconds}s`}
          />
        </div>
      </form>

      <aside className="lg:sticky lg:top-24">
        <div className="rounded-xl border border-line bg-surface p-5">
          <h2 className="text-sm font-semibold">Your quiz</h2>
          <dl className="mt-3 divide-y divide-line">
            <SummaryRow
              label="Category"
              value={selectedCategory ? decodeHtml(selectedCategory) : 'Any Category'}
            />
            <SummaryRow label="Difficulty" value={difficultyLabel(values.difficulty)} />
            <SummaryRow label="Type" value={typeLabel(values.type)} />
            <SummaryRow label="Questions" value={values.amount} />
            <SummaryRow label="Time each" value={`${values.timePerQuestion}s`} />
          </dl>

          {error && (
            <ErrorMessage
              className="mt-4"
              title="Could not load your quiz"
              message={error}
              onRetry={submit}
            />
          )}

          <Button type="submit" form="quiz-form" size="lg" className="mt-5 w-full" disabled={submitting}>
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
          <p className="mt-3 text-center text-xs leading-relaxed text-muted">
            Questions are fetched live from the Open Trivia Database.
          </p>
        </div>
      </aside>
    </div>
  );
}
