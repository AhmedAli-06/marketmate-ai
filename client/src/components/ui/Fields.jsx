import { useId } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import clsx from 'clsx';

const FIELD_BASE =
  'w-full rounded-sm border border-transparent bg-surface-2 px-3.5 py-2.5 text-body text-ink placeholder:text-ink-3 transition duration-150 hover:border-line focus:border-accent/60 focus:bg-surface focus:outline-none focus:ring-4 focus:ring-accent-soft';

/**
 * Label + control + message wrapper.
 * Children receive `(id, ariaProps)` so the control wires itself to the label,
 * the hint and the error message for screen readers.
 */
export function Field({ label, helper, error, children, className }) {
  const id = useId();
  const messageId = `${id}-message`;
  const describedBy = error || helper ? messageId : undefined;
  const ariaProps = {
    'aria-describedby': describedBy,
    'aria-invalid': error ? true : undefined,
  };
  return (
    <div className={clsx('space-y-1.5', className)}>
      {label && (
        <label htmlFor={id} className="block text-small font-medium text-ink-2">
          {label}
        </label>
      )}
      {typeof children === 'function' ? children(id, ariaProps) : children}
      {error ? (
        <p id={messageId} className="text-small text-bad" role="alert">
          {error}
        </p>
      ) : (
        helper && (
          <p id={messageId} className="text-small text-ink-3">
            {helper}
          </p>
        )
      )}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={clsx(FIELD_BASE, 'h-11', className)} {...props} />;
}

export function Textarea({ className, rows = 3, ...props }) {
  return <textarea rows={rows} className={clsx(FIELD_BASE, 'resize-y', className)} {...props} />;
}

export function Select({ className, children, ...props }) {
  return (
    <select className={clsx(FIELD_BASE, 'h-11 pr-8', className)} {...props}>
      {children}
    </select>
  );
}

export function Segmented({ options, value, onChange, className, ariaLabel }) {
  const groupId = useId();
  const normalized = options.map((option) => (typeof option === 'string' ? { value: option, label: option } : option));
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={clsx(
        'no-scrollbar flex w-full min-w-0 gap-1 overflow-x-auto overscroll-x-contain rounded-md border border-line/70 bg-surface-2 p-1',
        className
      )}
    >
      {normalized.map((option) => {
        const active = option.value === value;
        const Icon = option.icon;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={clsx(
              'relative flex min-h-[36px] items-center justify-center gap-1.5 whitespace-nowrap rounded-sm px-3 text-small font-medium transition-colors duration-150',
              active ? 'text-ink' : 'text-ink-2 hover:text-ink'
            )}
          >
            {active && (
              <motion.span
                layoutId={`seg-${groupId}`}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-sm bg-surface shadow-s1"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {Icon && <Icon size={14} strokeWidth={1.85} aria-hidden="true" />}
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Checkbox({ label, checked, onChange, description, disabled }) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={clsx(
        'flex cursor-pointer items-start gap-3 rounded-md border p-3 transition-all duration-150',
        checked
          ? 'border-accent/45 bg-accent-soft/65 shadow-s1'
          : 'border-line bg-surface hover:border-ink-3/40 hover:bg-surface-2/60',
        disabled && 'cursor-not-allowed opacity-60'
      )}
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
        disabled={disabled}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={clsx(
          'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors',
          checked ? 'border-accent bg-accent text-accent-ink' : 'border-line bg-surface-2 text-transparent'
        )}
      >
        <Check size={13} strokeWidth={2.5} />
      </span>
      <span className="min-w-0">
        <span className="block text-body font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-small text-ink-2">{description}</span>}
      </span>
    </label>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, format = (v) => v, className }) {
  const id = useId();
  const pct = max > min ? Math.min(100, Math.max(0, ((Number(value) - min) / (max - min)) * 100)) : 0;
  return (
    <div className={clsx('space-y-2', className)}>
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="text-small font-medium text-ink-2">
          {label}
        </label>
        <span className="tabular rounded-full border border-line bg-surface-2 px-2.5 py-0.5 font-mono text-small font-semibold text-ink">
          {format(value)}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--slider-pct': `${pct}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mm-slider w-full cursor-pointer"
      />
    </div>
  );
}
