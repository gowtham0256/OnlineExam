import { useCallback, useEffect, useRef, useState } from 'react';
import { calculateRemainingSeconds } from '../utils/timer.js';

export function useExamTimer({ deadlineMs, durationSeconds, enabled = true, onExpire }) {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    enabled ? calculateRemainingSeconds(deadlineMs, Date.now(), durationSeconds) : 0
  );
  const expiredFiredRef = useRef(false);
  const onExpireRef = useRef(onExpire);

  useEffect(() => {
    onExpireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    expiredFiredRef.current = false;
    if (!enabled || !Number.isFinite(deadlineMs)) {
      setRemainingSeconds(0);
      return;
    }

    const syncClock = () => {
      const next = calculateRemainingSeconds(deadlineMs, Date.now(), durationSeconds);
      setRemainingSeconds(next);
      if (next <= 0 && !expiredFiredRef.current) {
        expiredFiredRef.current = true;
        if (typeof onExpireRef.current === 'function') {
          onExpireRef.current();
        }
      }
    };

    syncClock();
    const intervalId = setInterval(syncClock, 500);

    const handleVisibilityOrFocus = () => {
      if (typeof document === 'undefined' || !document.hidden) {
        syncClock();
      }
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
    };
  }, [deadlineMs, durationSeconds, enabled]);

  const forceResync = useCallback(() => {
    if (!enabled || !Number.isFinite(deadlineMs)) return 0;
    const next = calculateRemainingSeconds(deadlineMs, Date.now(), durationSeconds);
    setRemainingSeconds(next);
    return next;
  }, [deadlineMs, durationSeconds, enabled]);

  return {
    remainingSeconds,
    isExpired: enabled && remainingSeconds <= 0,
    isWarning: enabled && remainingSeconds > 0 && remainingSeconds <= 300 && remainingSeconds > 60,
    isCritical: enabled && remainingSeconds > 0 && remainingSeconds <= 60,
    forceResync,
  };
}
