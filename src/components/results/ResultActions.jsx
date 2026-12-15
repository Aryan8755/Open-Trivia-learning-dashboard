import { Link } from 'react-router-dom';
import { Plus, RefreshCw } from 'lucide-react';
import { Button, ErrorMessage, Spinner, buttonClasses } from '../common';

export default function ResultActions({ onRetake, onNewQuiz, retaking, error }) {
  return (
    <section className="border-t border-line pt-6" aria-label="Next steps">
      {error && (
        <ErrorMessage className="mb-4" title="Could not start the retake" message={error} />
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <Button onClick={onRetake} disabled={retaking} className="w-full sm:w-auto">
          {retaking ? <Spinner /> : <RefreshCw size={16} aria-hidden="true" />}
          {retaking ? 'Loading…' : 'Retake Quiz'}
        </Button>

        <Button variant="secondary" onClick={onNewQuiz} className="w-full sm:w-auto">
          <Plus size={16} aria-hidden="true" />
          Start New Quiz
        </Button>

        <Link
          to="/"
          className={buttonClasses({
            variant: 'ghost',
            className: 'w-full sm:ml-auto sm:w-auto',
          })}
        >
          Back to Dashboard
        </Link>
      </div>
    </section>
  );
}
