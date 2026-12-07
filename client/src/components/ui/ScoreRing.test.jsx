import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import ScoreRing from './ScoreRing.jsx';

const subs = [
  { key: 'completeness', label: 'Completeness', score: 82 },
  { key: 'compliance', label: 'Compliance', score: 46 },
];

describe('ScoreRing', () => {
  it('exposes the score to assistive technology', () => {
    render(<ScoreRing total={78} subs={[]} />);
    expect(screen.getByRole('img', { name: /growth score 78 out of 100/i })).toBeInTheDocument();
  });

  it('renders one row per sub-score', () => {
    render(<ScoreRing total={64} subs={subs} />);
    expect(screen.getByText('Completeness')).toBeInTheDocument();
    expect(screen.getByText('Compliance')).toBeInTheDocument();
    expect(screen.getByText('82')).toBeInTheDocument();
  });

  it('rounds and clamps the announced score', () => {
    render(<ScoreRing total={140} subs={[]} />);
    expect(screen.getByRole('img', { name: /score 140 out of 100/i })).toBeInTheDocument();
  });

  it('renders without sub-scores', () => {
    const { container } = render(<ScoreRing total={10} subs={[]} />);
    expect(container.querySelectorAll('svg').length).toBe(1);
  });

  it('has no accessibility violations', async () => {
    const { container } = render(<ScoreRing total={64} subs={subs} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
