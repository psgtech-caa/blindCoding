'use client';

import React from 'react';
import { useTimer } from '@/hooks/useTimer';

interface ContestTimerProps {
  endTime: Date | string;
  onTimeUp?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const ContestTimer: React.FC<ContestTimerProps> = ({
  endTime,
  onTimeUp,
  size = 'md',
}) => {
  const timer = useTimer({
    endTime,
    onTimeUp,
    onWarning: () => {
      // Could play a sound or show notification
      console.log('5 minutes remaining!');
    },
    onCritical: () => {
      // Could play an alert sound
      console.log('1 minute remaining!');
    },
  });

  const sizeClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
  };

  const containerClasses = {
    sm: 'px-3 py-1',
    md: 'px-4 py-2',
    lg: 'px-6 py-3',
  };

  // Determine color based on timer state
  const getColorClasses = () => {
    if (timer.hasEnded) {
      return 'bg-gray-700 text-gray-400';
    }
    if (timer.isCritical) {
      return 'bg-red-500 text-white animate-pulse';
    }
    if (timer.isWarning) {
      return 'bg-yellow-500 text-black';
    }
    return 'bg-green-600 text-white';
  };

  return (
    <div className={`inline-flex flex-col items-center rounded-lg ${containerClasses[size]} ${getColorClasses()}`}>
      <div className="text-xs uppercase tracking-wide opacity-75 mb-1">
        {timer.hasEnded ? 'Time\'s Up!' : 'Time Remaining'}
      </div>
      
      <div className={`font-mono font-bold ${sizeClasses[size]}`}>
        {timer.formatted}
      </div>

      {timer.hasEnded && (
        <div className="text-xs mt-1">
          Contest has ended
        </div>
      )}

      {timer.isCritical && !timer.hasEnded && (
        <div className="text-xs mt-1 font-semibold">
          ⚠️ Last minute!
        </div>
      )}
    </div>
  );
};

export default ContestTimer;