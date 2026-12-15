import { useEffect, useRef, useState } from 'react';

/**
 * Question countdown in whole seconds.
 * A deadline keeps it accurate when the tab is throttled; calling code restarts it
 * with a new resetKey for every question and pauses it with running=false.
 */
export function useTimer({ duration, resetKey, running, onExpire }) {
  const [remaining, setRemaining] = useState(duration);
  const onExpireRef = useRef(onExpire);
  const expiredRef = useRef(false);
  const remainingMsRef = useRef(duration * 1000);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    remainingMsRef.current = duration * 1000;
    setRemaining(duration);
    expiredRef.current = false;
  }, [duration, resetKey]);

  useEffect(() => {
    if (!running) return undefined;

    const deadline = Date.now() + remainingMsRef.current;
    const tick = () => {
      const leftMs = Math.max(0, deadline - Date.now());
      remainingMsRef.current = leftMs;
      setRemaining(Math.ceil(leftMs / 1000));
      if (leftMs === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
    };

    tick();
    const interval = window.setInterval(tick, 250);
    return () => {
      window.clearInterval(interval);
      remainingMsRef.current = Math.max(0, deadline - Date.now());
    };
  }, [duration, resetKey, running]);

  return remaining;
}
