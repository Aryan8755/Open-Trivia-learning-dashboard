import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AlertCircle, RefreshCw } from 'lucide-react';
import { cx } from '../../utils/cx';

const base =
  'inline-flex items-center justify-center gap-2 rounded-lg text-sm font-medium transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary: 'bg-primary text-white hover:bg-primary-dark',
  secondary: 'border border-line bg-surface text-ink hover:bg-background',
  ghost: 'text-muted hover:bg-faint hover:text-ink',
  danger: 'bg-error text-white hover:bg-error-dark',
  dangerOutline: 'border border-line bg-surface text-error hover:border-error/25 hover:bg-error-soft',
  dangerGhost: 'text-error hover:bg-error-soft',
};

const sizes = {
  sm: 'h-9 px-3.5',
  md: 'h-10 px-4',
  lg: 'h-11 px-5 text-base sm:h-12 sm:px-6',
};

export function buttonClasses({ variant = 'primary', size = 'md', className = '' } = {}) {
  return cx(base, variants[variant], sizes[size], className);
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...props }) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

export function Spinner({ className }) {
  return (
    <span
      aria-hidden="true"
      className={cx('inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent', className)}
    />
  );
}

export function LoadingSpinner({ label = 'Loading…', className }) {
  return (
    <div className={cx('flex items-center justify-center gap-3 py-10 text-sm text-muted', className)} role="status">
      <Spinner className="text-primary" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorMessage({ title = 'Something went wrong', message, onRetry, retryLabel = 'Try again', className }) {
  return (
    <div role="alert" className={cx('rounded-lg border border-error/20 bg-error-soft p-4 text-sm', className)}>
      <div className="flex gap-3">
        <AlertCircle size={18} className="mt-0.5 shrink-0 text-error" aria-hidden="true" />
        <div>
          <p className="font-medium text-ink">{title}</p>
          {message && <p className="mt-1 leading-relaxed text-muted">{message}</p>}
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="mt-3 inline-flex items-center gap-1.5 font-medium text-primary hover:text-primary-dark"
            >
              <RefreshCw size={14} aria-hidden="true" />
              {retryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, description, action, className }) {
  return (
    <div className={cx('px-5 py-10 text-center sm:py-12', className)}>
      <p className="font-medium text-ink">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ConfirmationModal({
  open,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  danger = false,
}) {
  const cancelRef = useRef(null);
  const dialogRef = useRef(null);
  const onCancelRef = useRef(onCancel);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    onCancelRef.current = onCancel;
  }, [onCancel]);

  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancelRef.current();
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = dialogRef.current?.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!dialogRef.current?.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const previousOverflow = document.body.style.overflow;
    previousFocusRef.current = document.activeElement;

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    const focusTimer = window.setTimeout(() => cancelRef.current?.focus(), 0);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.clearTimeout(focusTimer);
      if (previousFocusRef.current?.isConnected) previousFocusRef.current.focus();
    };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-ink/40 p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-description"
        className="w-full max-w-sm animate-dialog-in rounded-xl border border-line bg-surface p-5 sm:p-6"
      >
        <h2 id="confirm-title" className="text-base font-semibold">
          {title}
        </h2>
        <p id="confirm-description" className="mt-1.5 text-sm leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button ref={cancelRef} variant="secondary" onClick={onCancel}>
            {cancelLabel}
          </Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
