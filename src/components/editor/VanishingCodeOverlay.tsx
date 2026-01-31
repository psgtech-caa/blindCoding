'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';

interface VanishingLine {
  lineNumber: number;
  content: string;
  addedAt: number;
  vanishesAt: number;
}

interface VanishingCodeOverlayProps {
  code: string;
  vanishTimeSeconds: number;
  enabled?: boolean;
  onLineVanish?: (lineNumber: number) => void;
}

/**
 * Vanishing Code Mode Overlay
 * Code lines disappear after a fixed time.
 * No scrolling back allowed.
 */
const VanishingCodeOverlay: React.FC<VanishingCodeOverlayProps> = ({
  code,
  vanishTimeSeconds = 30,
  enabled = true,
  onLineVanish,
}) => {
  const [vanishedLines, setVanishedLines] = useState<Set<number>>(new Set());
  const [lineTimers, setLineTimers] = useState<Map<number, VanishingLine>>(new Map());
  const previousCodeRef = useRef<string>('');

  // Track new lines and start their vanish timers
  useEffect(() => {
    if (!enabled) return;

    const currentLines = code.split('\n');
    const previousLines = previousCodeRef.current.split('\n');

    // Find new or changed lines
    currentLines.forEach((content, index) => {
      const previousContent = previousLines[index];
      
      // If this is a new line or content changed
      if (content !== previousContent && content.trim().length > 0) {
        const now = Date.now();
        const vanishTime = now + vanishTimeSeconds * 1000;

        setLineTimers((prev) => {
          const newMap = new Map(prev);
          newMap.set(index, {
            lineNumber: index,
            content,
            addedAt: now,
            vanishesAt: vanishTime,
          });
          return newMap;
        });
      }
    });

    previousCodeRef.current = code;
  }, [code, enabled, vanishTimeSeconds]);

  // Process vanishing lines
  useEffect(() => {
    if (!enabled || lineTimers.size === 0) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const newVanished = new Set(vanishedLines);
      let hasChanges = false;

      lineTimers.forEach((timer, lineNumber) => {
        if (now >= timer.vanishesAt && !vanishedLines.has(lineNumber)) {
          newVanished.add(lineNumber);
          hasChanges = true;
          onLineVanish?.(lineNumber);
        }
      });

      if (hasChanges) {
        setVanishedLines(newVanished);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [enabled, lineTimers, vanishedLines, onLineVanish]);

  // Calculate time remaining for each line
  const getTimeRemaining = useCallback((lineNumber: number): number => {
    const timer = lineTimers.get(lineNumber);
    if (!timer) return vanishTimeSeconds;
    const remaining = Math.max(0, Math.ceil((timer.vanishesAt - Date.now()) / 1000));
    return remaining;
  }, [lineTimers, vanishTimeSeconds]);

  if (!enabled) return null;

  const lines = code.split('\n');

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Vanished line overlays */}
      {lines.map((_, index) => {
        const isVanished = vanishedLines.has(index);
        const timeRemaining = getTimeRemaining(index);
        const isWarning = timeRemaining <= 5 && timeRemaining > 0;

        if (!isVanished && !isWarning) return null;

        return (
          <div
            key={index}
            className={`absolute left-0 right-0 ${
              isVanished
                ? 'bg-black/80 backdrop-blur-sm'
                : 'bg-red-500/10 border-l-2 border-red-500'
            }`}
            style={{
              top: `${(index / lines.length) * 100}%`,
              height: `${100 / lines.length}%`,
              minHeight: '20px',
            }}
          >
            {isVanished && (
              <div className="flex items-center justify-center h-full text-gray-500 text-xs">
                Line vanished
              </div>
            )}
            {isWarning && !isVanished && (
              <div className="absolute right-2 top-1/2 -translate-y-1/2 bg-red-500 text-white px-2 py-0.5 rounded text-xs font-bold animate-pulse">
                {timeRemaining}s
              </div>
            )}
          </div>
        );
      })}

      {/* Mode indicator */}
      <div className="absolute top-2 right-2 bg-purple-500/20 text-purple-400 px-3 py-1 rounded text-xs font-medium">
        ⏳ Vanishing Mode: {vanishTimeSeconds}s per line
      </div>

      {/* Stats */}
      <div className="absolute bottom-2 right-2 text-gray-400 text-xs">
        {vanishedLines.size} / {lines.length} lines vanished
      </div>
    </div>
  );
};

export default VanishingCodeOverlay;