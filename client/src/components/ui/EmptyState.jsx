import clsx from 'clsx';

const ILLUSTRATIONS = {
  spark: (
    <>
      <circle cx="60" cy="48" r="24" />
      <path d="M60 30v36M42 48h36" />
      <path d="M22 72c10-6 20-6 30 0s20 6 30 0 20-6 30 0" />
    </>
  ),
  chart: (
    <>
      <path d="M20 82V26M20 82h80" />
      <path d="M34 68l16-20 14 10 22-30" />
      <circle cx="86" cy="28" r="3" />
    </>
  ),
  users: (
    <>
      <circle cx="48" cy="42" r="12" />
      <path d="M28 78c2-14 10-22 20-22s18 8 20 22" />
      <circle cx="82" cy="46" r="9" />
      <path d="M70 74c2-10 7-16 16-16 8 0 13 6 15 16" />
    </>
  ),
};

export default function EmptyState({ title, description, action, icon = 'spark', className }) {
  return (
    <div
      className={clsx(
        'flex flex-col items-center rounded-lg border border-dashed border-line bg-surface/70 px-6 py-12 text-center',
        className
      )}
    >
      <div className="mb-4 flex h-24 w-28 items-center justify-center rounded-full bg-surface-2/80">
        <svg
          viewBox="0 0 120 96"
          className="h-20 w-24 text-ink-3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {ILLUSTRATIONS[icon] || ILLUSTRATIONS.spark}
        </svg>
      </div>
      <h3 className="text-h3 font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-small text-ink-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
