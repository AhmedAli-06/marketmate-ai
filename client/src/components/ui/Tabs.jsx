import { useId } from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

export default function Tabs({ tabs, value, onChange, className }) {
  const tabsId = useId();
  return (
    <div
      className={clsx(
        'no-scrollbar flex w-full min-w-0 gap-1 overflow-x-auto overscroll-x-contain border-b border-line',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={clsx(
              'relative flex min-h-[44px] items-center gap-1.5 whitespace-nowrap px-3.5 text-body font-medium transition-colors',
              active ? 'text-ink' : 'text-ink-3 hover:text-ink-2'
            )}
          >
            <span>{tab.label}</span>
            {tab.count != null && (
              <span
                className={clsx(
                  'tabular rounded-full px-2 py-0.5 text-micro font-semibold',
                  active ? 'bg-accent-soft text-accent-text' : 'bg-surface-2 text-ink-3'
                )}
              >
                {tab.count}
              </span>
            )}
            {active && (
              <motion.span
                layoutId={`tab-line-${tabsId}`}
                transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
