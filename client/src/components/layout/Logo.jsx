import { Link } from 'react-router-dom';

export default function Logo({ compact = false, inverted = false }) {
  return (
    <Link
      to="/dashboard"
      className="group inline-flex min-h-[36px] items-center gap-2.5 rounded-sm"
      aria-label="MarketMate AI home"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-[7px] transition-transform duration-150 group-hover:scale-105 ${
          inverted ? 'bg-white text-[#0B0B0D]' : 'bg-ink text-paper'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 17l5-5 4 4 7-9" />
          <path d="M15 7h5v5" />
        </svg>
      </span>
      {!compact && (
        <span
          className={`font-display text-[15px] font-semibold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}
        >
          MarketMate
          <span className="ml-1 font-mono text-[11px] font-medium uppercase tracking-wider text-accent">AI</span>
        </span>
      )}
    </Link>
  );
}
