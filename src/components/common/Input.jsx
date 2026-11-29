import { useId } from 'react';

export function Input({
  label,
  error,
  hint,
  required = false,
  multiline = false,
  rightAction = null,
  id: providedId,
  className = '',
  ...props
}) {
  const generatedId = useId();
  const id = providedId || generatedId;
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy = [error ? errorId : null, hint ? hintId : null]
    .filter(Boolean)
    .join(' ') || undefined;

  const ControlTag = multiline ? 'textarea' : 'input';
  const controlClass = [
    'field-control',
    multiline ? 'field-textarea' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
          {required && (
            <span className="field-required" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      <div className={rightAction ? 'input-with-action' : undefined}>
        <ControlTag
          id={id}
          className={controlClass}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          required={required}
          {...props}
        />
        {rightAction}
      </div>
      {hint && !error && (
        <span id={hintId} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={errorId} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
