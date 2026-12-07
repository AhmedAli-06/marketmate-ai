import { useCountUp } from '../../hooks/useCountUp.js';
import Sparkline from './Sparkline.jsx';
import clsx from 'clsx';

const DELTA_TONES = {
  good: 'bg-good-soft text-good',
  bad: 'bg-bad-soft text-bad',
  warn: 'bg-warn-soft text-warn',
  neutral: 'bg-surface-2 text-ink-2',
};

export default function Stat({
  label,
  value,
  format = (v) => Math.round(v).toLocaleString('en-IN'),
  delta,
  tone = 'neutral',
  spark,
  hint,
  className,
}) {
  const numeric = typeof value === 'number';
  const counted = useCountUp(numeric ? value : 0, 500);
  const display = numeric ? format(counted) : value;

  return (
    <div className={clsx('flex flex-col', className)}>
      <p className="font-mono text-micro font-medium uppercase tracking-[0.06em] text-ink-3">{label}</p>
      <div className="mt-2 flex items-end justify-between gap-3">
        <p className="tabular font-display text-display-sm font-semibold leading-none text-ink">{display}</p>
        {spark?.length > 0 && <Sparkline data={spark} width={88} height={26} className="shrink-0" />}
      </div>
      {(delta || hint) && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          {delta && (
            <span className={clsx('rounded-sm px-1.5 py-0.5 font-mono text-micro font-medium', DELTA_TONES[tone])}>
              {delta}
            </span>
          )}
          {hint && <span className="text-small text-ink-3">{hint}</span>}
        </div>
      )}
    </div>
  );
}
