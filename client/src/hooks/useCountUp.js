import { useEffect, useRef, useState } from 'react';

export function useCountUp(value, duration = 500) {
  const [display, setDisplay] = useState(0);
  const previous = useRef(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target);
      previous.current = target;
      return undefined;
    }
    const from = previous.current;
    const start = performance.now();
    let frame;
    const tick = () => {
      // Read the clock here so the ramp works even when the frame timestamp
      // and performance.now() do not share the same time origin.
      const progress = Math.min(1, Math.max(0, (performance.now() - start) / duration));
      setDisplay(from + (target - from) * progress);
      if (progress < 1) frame = requestAnimationFrame(tick);
      else previous.current = target;
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return display;
}
