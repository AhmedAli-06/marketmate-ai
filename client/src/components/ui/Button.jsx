import clsx from 'clsx';
import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary: 'bg-accent text-accent-ink shadow-accent hover:bg-accent-hover',
  secondary: 'border border-line bg-surface text-ink shadow-s1 hover:bg-surface-2',
  ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
  danger: 'bg-bad text-white shadow-s1 hover:brightness-95',
};

const SIZES = {
  sm: 'h-8 px-3 text-small gap-1.5',
  md: 'h-9 px-4 text-body gap-2',
  lg: 'h-10 px-5 text-body gap-2',
};

export default function Button({
  as: Tag = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  className,
  children,
  disabled,
  ...props
}) {
  const isButton = Tag === 'button';
  return (
    <Tag
      className={clsx(
        'group inline-flex select-none items-center justify-center rounded-sm font-medium transition-all duration-150 ease-calm active:scale-[0.985] disabled:pointer-events-none disabled:opacity-50',
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      disabled={isButton ? disabled || loading : undefined}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 size={15} className="animate-spin" aria-hidden="true" />}
      {children}
    </Tag>
  );
}
