export const inr = (value, options = {}) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0, ...options }).format(
    Number(value) || 0
  );

export const compactNumber = (value) =>
  new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(Number(value) || 0);

export const percent = (fraction, digits = 1) => `${((Number(fraction) || 0) * 100).toFixed(digits)}%`;

export const dateLabel = (value, options = { day: 'numeric', month: 'short', year: 'numeric' }) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', options);
};

export const dayMonth = (value) => dateLabel(value, { day: 'numeric', month: 'short' });

export const todayInput = () => new Date().toISOString().slice(0, 10);

export const addDaysInput = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
};

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const statusTone = (status) => ({ active: 'good', completed: 'info', draft: 'neutral' })[status] || 'neutral';
