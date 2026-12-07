import clsx from 'clsx';

export function Skeleton({ className }) {
  return <div className={clsx('skeleton rounded-md', className)} aria-hidden="true" />;
}

export function CardSkeleton({ lines = 3, className }) {
  return (
    <div className={clsx('rounded-lg border border-line bg-surface p-6 shadow-s1', className)}>
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-8 w-2/3" />
      {Array.from({ length: lines }).map((_, index) => (
        <Skeleton key={index} className="mt-3 h-3 w-full" />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading page">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="h-4 w-80 max-w-full" />
      <div className="grid gap-4 md:grid-cols-3">
        <CardSkeleton />
        <CardSkeleton />
        <CardSkeleton />
      </div>
      <CardSkeleton lines={5} />
    </div>
  );
}
