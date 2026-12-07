import clsx from 'clsx';

export default function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={clsx('mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-5', className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="mb-1 font-mono text-micro font-medium uppercase tracking-[0.08em] text-ink-3">{eyebrow}</p>
        )}
        <h1 className="text-h1 font-semibold text-ink">{title}</h1>
        {description && <p className="mt-1 text-body text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
