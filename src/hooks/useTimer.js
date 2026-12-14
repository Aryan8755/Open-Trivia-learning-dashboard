import { useEffect, useRef, useState } from 'react';

/**
 * Question countdown in whole seconds.
 * A deadline keeps it accurate when the tab is throttled; calling code restarts it
 * with a new resetKey for every question and stops it with running=false.
 */
export function useTimer({ duration, resetKey, running, onExpire }) {
  const [remaining, setRemaining] = useState(duration);
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    setRemaining(duration);
    expiredRef.current = false;
  }, [duration, resetKey]);

  useEffect(() => {
    if (!running) return undefined;

    const deadline = Date.now() + duration * 1000;
    const tick = () => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => window.clearInterval(interval);
  }, [duration, resetKey, running]);

  return remaining;
}
