'use client';

import { useState, useEffect, useCallback } from 'react';

const RESEND_INTERVAL_SECONDS = 30;

export function useOtpTimer() {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(0);
  const [canResend, setCanResend] = useState<boolean>(true);

  const startTimer = useCallback((durationSeconds: number = RESEND_INTERVAL_SECONDS) => {
    setSecondsRemaining(durationSeconds);
    setCanResend(false);
  }, []);

  useEffect(() => {
    if (secondsRemaining <= 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsRemaining]);

  return {
    secondsRemaining,
    canResend,
    startTimer
  };
}
