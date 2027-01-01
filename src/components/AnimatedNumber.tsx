'use client';

import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  decimals?: number;
  className?: string;
  prefix?: string;
  suffix?: string;
  'data-testid'?: string;
}

/**
 * Smooth cubic-out number tween (deterministic SSR initial render -> zero hydration mismatch).
 */
export function AnimatedNumber({
  value,
  decimals = 1,
  className,
  prefix = '',
  suffix = '',
  'data-testid': testId,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevRef.current;
    const endVal = value;
    prevRef.current = value;

    if (!Number.isFinite(startVal) || !Number.isFinite(endVal) || Math.abs(endVal - startVal) < 0.01) {
      setDisplay(endVal);
      return;
    }

    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(endVal);
      return;
    }

    const duration = 360;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (t < 1) rafId = requestAnimationFrame(tick);
      else setDisplay(endVal);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span className={className} data-testid={testId}>
      {prefix}
      {Number.isFinite(display) ? display.toFixed(decimals) : '—'}
      {suffix}
    </span>
  );
}
