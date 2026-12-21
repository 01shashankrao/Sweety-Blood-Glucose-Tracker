import { useEffect, useState } from 'react';

export default function CountUp({ value, decimals = 0, duration = 450 }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value);
    if (!Number.isFinite(target)) {
      setDisplay(0);
      return;
    }

    const startTime = performance.now();
    let frameId;

    function update(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(target * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(update);
      }
    }

    frameId = requestAnimationFrame(update);
    return () => cancelAnimationFrame(frameId);
  }, [value, duration]);

  return <>{display.toFixed(decimals)}</>;
}
