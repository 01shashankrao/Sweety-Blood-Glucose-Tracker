import { useEffect, useRef, useState } from 'react';

export default function AnimatedNumber({ value, decimals = 0, duration = 480 }) {
  const [displayValue, setDisplayValue] = useState(value ?? 0);
  const prevRef = useRef(0);

  useEffect(() => {
    const target = Number(value);
    if (!Number.isFinite(target)) {
      setDisplayValue(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      prevRef.current = target;
      setDisplayValue(target);
      return;
    }

    const start = prevRef.current;
    const startTime = performance.now();
    let frameId;

    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // easeOutExpo feel
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const next = start + (target - start) * eased;
      setDisplayValue(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        prevRef.current = target;
      }
    }

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <>{Number(displayValue).toFixed(decimals)}</>;
}
