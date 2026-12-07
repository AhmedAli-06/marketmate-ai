import clsx from 'clsx';

const VARIANTS = {
  default: 'border-line bg-surface shadow-s1',
  hero: 'border-line border-t-2 border-t-accent bg-surface shadow-s1',
  subtle: 'border-line bg-surface-2/60',
};

export default function Card({
  as: Tag = 'div',
  interactive = false,
  variant = 'default',
  className,
  children,
  ...props
}) {
  return (
    <Tag
      className={clsx(
        // min-w-0 lets the card shrink inside grid/flex parents so wide content scrolls inside it.
        'min-w-0 rounded-lg border p-4 sm:p-5',
        VARIANTS[variant] || VARIANTS.default,
        interactive && 'transition-colors duration-150 hover:border-ink-3/50',
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

export function CardHeader({ eyebrow, title, subtitle, action, className }) {
  return (
    <div className={clsx('mb-4 flex items-start justify-between gap-4', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="mb-0.5 text-micro font-medium uppercase tracking-[0.08em] text-ink-3">{eyebrow}</p>}
        {title && <h2 className="text-h2 font-semibold text-ink">{title}</h2>}
        {subtitle && <p className="mt-1 text-small text-ink-2">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
