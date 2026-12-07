import { ArrowUpRight } from 'lucide-react';
import clsx from 'clsx';

function dateParts(dateStr) {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '' };
  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
  };
}

export default function Timeline({ events = [], onPlan, className = '' }) {
  if (!events.length) {
    return <p className="text-small text-ink-3">No occasions in this window. Try a 90-day view.</p>;
  }
  return (
    <div
      className={clsx('no-scrollbar flex w-full min-w-0 gap-2.5 overflow-x-auto overscroll-x-contain pb-1', className)}
    >
      {events.map((event) => {
        const soon = event.daysAway <= 7;
        const { day, month } = dateParts(event.date);
        return (
          <button
            key={event.id}
            type="button"
            onClick={() => onPlan?.(event)}
            className="group flex min-w-[205px] max-w-[230px] flex-1 basis-[205px] flex-col justify-between rounded-md border border-line bg-surface p-3.5 text-left transition-colors duration-150 hover:border-ink-3/50 hover:bg-surface-2/40"
            aria-label={`Plan a campaign for ${event.name} on ${event.date}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-sm border border-line bg-surface-2 font-mono leading-none">
                  <span className="text-[9px] font-semibold uppercase tracking-wider text-ink-3">{month}</span>
                  <span className="mt-0.5 text-small font-bold text-ink">{day}</span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-body font-semibold text-ink">{event.name}</p>
                  <p className={clsx('font-mono text-micro', soon ? 'font-semibold text-accent-text' : 'text-ink-3')}>
                    {event.daysAway === 0 ? 'Today' : `In ${event.daysAway}d`}
                  </p>
                </div>
              </div>
              <ArrowUpRight
                size={15}
                className="shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink"
              />
            </div>
            <p className="mt-2.5 line-clamp-2 text-small text-ink-2">{event.note}</p>
          </button>
        );
      })}
    </div>
  );
}
