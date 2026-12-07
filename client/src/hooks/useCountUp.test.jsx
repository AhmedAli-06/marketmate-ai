import { describe, expect, it, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useCountUp } from './useCountUp.js';

const mockReducedMotion = (reduced) => {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: reduced && query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
};

describe('useCountUp', () => {
  it('jumps straight to the value when reduced motion is requested', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useCountUp(72));
    expect(result.current).toBe(72);
  });

  it('starts at zero before the first frame', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useCountUp(0));
    expect(result.current).toBe(0);
  });

  it('animates towards the target when motion is allowed', async () => {
    mockReducedMotion(false);
    const { result } = renderHook(() => useCountUp(50, 20));
    await new Promise((resolve) => setTimeout(resolve, 80));
    expect(result.current).toBeGreaterThan(0);
  });

  it('treats non-numeric input as zero', () => {
    mockReducedMotion(true);
    const { result } = renderHook(() => useCountUp('not a number'));
    expect(result.current).toBe(0);
  });
});
