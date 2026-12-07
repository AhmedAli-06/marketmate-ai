import { motion } from 'framer-motion';
import { useCountUp } from '../../hooks/useCountUp.js';
import clsx from 'clsx';

function barTone(score) {
  if (score >= 70) return 'bg-good';
  if (score >= 45) return 'bg-ink';
  return 'bg-accent';
}

export default function ScoreRing({ total = 0, subs = [], size = 168, stroke = 9, showSubs = true, className }) {
  const display = useCountUp(total, 650);
  const clamped = Math.min(100, Math.max(0, total));
  const radius = (size - stroke) / 2 - 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;
  const center = size / 2;

  return (
    <div className={clsx('flex flex-col items-center', className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          role="img"
          aria-label={`Growth score ${Math.round(total)} out of 100`}
        >
          <g transform={`rotate(-90 ${center} ${center})`}>
            <circle cx={center} cy={center} r={radius} fill="none" stroke="var(--surface-2)" strokeWidth={stroke} />
            <motion.circle
              cx={center}
              cy={center}
              r={radius}
              fill="none"
              stroke="var(--accent)"
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 0.75, ease: [0.2, 0.7, 0.2, 1] }}
            />
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="flex items-baseline gap-0.5">
            <span className="tabular font-display text-[36px] font-bold leading-none text-ink">
              {Math.round(display)}
            </span>
            <span className="font-mono text-small text-ink-3">/100</span>
          </div>
          <span className="mt-1 font-mono text-micro uppercase tracking-wider text-ink-3">Score</span>
        </div>
      </div>

      {showSubs && subs.length > 0 && (
        <div className="mt-5 w-full space-y-2.5 border-t border-line pt-4">
          {subs.map((sub, index) => (
            <div key={sub.key} className="grid grid-cols-[1fr_76px_28px] items-center gap-3 text-small">
              <span className="truncate text-ink-2">{sub.label}</span>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                <motion.div
                  className={clsx('h-full rounded-full', barTone(sub.score))}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(4, sub.score)}%` }}
                  transition={{ duration: 0.55, delay: 0.05 + index * 0.04, ease: [0.2, 0.7, 0.2, 1] }}
                />
              </div>
              <span className="tabular text-right font-mono text-micro font-medium text-ink">{sub.score}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
