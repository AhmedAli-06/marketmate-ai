import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import clsx from 'clsx';

export default function CopyButton({ text, label = 'Copy', className, size = 'sm' }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement('textarea');
      area.value = text;
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      area.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-md px-2.5 font-medium text-ink-2 transition hover:bg-surface-2 hover:text-ink',
        size === 'sm' ? 'h-9 text-small' : 'h-11 text-body',
        className
      )}
      aria-label={copied ? 'Copied' : label}
    >
      {copied ? <Check size={16} className="text-good" /> : <Copy size={16} />}
      {copied ? 'Copied' : label}
    </button>
  );
}
