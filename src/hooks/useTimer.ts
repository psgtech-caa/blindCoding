import { useEffect, useState, useCallback, useRef } from 'react';
import { TIMER_WARNING_THRESHOLD, TIMER_CRITICAL_THRESHOLD } from '@/constants';

interface UseTimerOptions {
  endTime: Date | string;
  onTimeUp?: () => void;
  onWarning?: () => void;
  onCritical?: () => void;
}

interface UseTimerReturn {
  timeLeft: number; // seconds remaining
  isActive: boolean;
  hasEnded: boolean;
  isWarning: boolean;
  isCritical: boolean;
  formatted: string;
  hours: number;
  minutes: number;
  seconds: number;
}

export function useTimer({
  endTime,
  onTimeUp,
  onWarning,
  onCritical,
}: UseTimerOptions): UseTimerReturn {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const warningFired = useRef(false);
  const criticalFired = useRef(false);

  // Calculate initial time left
  const calculateTimeLeft = useCallback(() => {
    const end = new Date(endTime);
    const now = new Date();
    const diff = Math.max(0, Math.floor((end.getTime() - now.getTime()) / 1000));
    return diff;
  }, [endTime]);

  // Initialize timer
  useEffect(() => {
    const initialTime = calculateTimeLeft();
    setTimeLeft(initialTime);
    setIsActive(initialTime > 0);
    setHasEnded(initialTime <= 0);
    warningFired.current = false;
    criticalFired.current = false;
  }, [calculateTimeLeft]);

  // Timer tick
  useEffect(() => {
    if (!isActive || hasEnded) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        const newTime = prev - 1;

        // Check for warning threshold
        if (
          newTime <= TIMER_WARNING_THRESHOLD &&
          newTime > TIMER_CRITICAL_THRESHOLD &&
          !warningFired.current
        ) {
          warningFired.current = true;
          onWarning?.();
        }

        // Check for critical threshold
        if (newTime <= TIMER_CRITICAL_THRESHOLD && !criticalFired.current) {
          criticalFired.current = true;
          onCritical?.();
        }

        // Timer ended
        if (newTime <= 0) {
          setIsActive(false);
          setHasEnded(true);
          onTimeUp?.();
          return 0;
        }

        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive, hasEnded, onTimeUp, onWarning, onCritical]);

  // Format time
  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const formatted = hours > 0
    ? `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
    : `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return {
    timeLeft,
    isActive,
    hasEnded,
    isWarning: timeLeft <= TIMER_WARNING_THRESHOLD && timeLeft > TIMER_CRITICAL_THRESHOLD,
    isCritical: timeLeft <= TIMER_CRITICAL_THRESHOLD && timeLeft > 0,
    formatted,
    hours,
    minutes,
    seconds,
  };
}

export default useTimer;