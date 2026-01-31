'use client';

import React, { useMemo } from 'react';

interface FogOfCodeOverlayProps {
  code: string;
  cursorLine: number;
  visibleLineCount: number;
  enabled?: boolean;
}

/**
 * Fog of Code Mode Overlay
 * Only shows the current function or last N lines.
 * Remaining code is masked with a fog effect.
 */
const FogOfCodeOverlay: React.FC<FogOfCodeOverlayProps> = ({
  code,
  cursorLine,
  visibleLineCount = 5,
  enabled = true,
}) => {
  const lines = useMemo(() => code.split('\n'), [code]);

  // Calculate visible range centered on cursor
  const visibleRange = useMemo(() => {
    const halfVisible = Math.floor(visibleLineCount / 2);
    const start = Math.max(0, cursorLine - halfVisible);
    const end = Math.min(lines.length, cursorLine + halfVisible + 1);
    return { start, end };
  }, [cursorLine, visibleLineCount, lines.length]);

  if (!enabled) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-10">
      {/* Top fog */}
      {visibleRange.start > 0 && (
        <div
          className="absolute left-0 right-0 bg-gradient-to-b from-gray-900 to-transparent"
          style={{
            top: 0,
            height: `${(visibleRange.start / lines.length) * 100}%`,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
            <span className="bg-gray-800 px-3 py-1 rounded-full">
              {visibleRange.start} lines hidden above
            </span>
          </div>
        </div>
      )}

      {/* Bottom fog */}
      {visibleRange.end < lines.length && (
        <div
          className="absolute left-0 right-0 bg-gradient-to-t from-gray-900 to-transparent"
          style={{
            bottom: 0,
            height: `${((lines.length - visibleRange.end) / lines.length) * 100}%`,
            backdropFilter: 'blur(4px)',
          }}
        >
          <div className="absolute inset-0 flex items-center justify-center text-gray-500 text-sm">
            <span className="bg-gray-800 px-3 py-1 rounded-full">
              {lines.length - visibleRange.end} lines hidden below
            </span>
          </div>
        </div>
      )}

      {/* Fog indicator */}
      <div className="absolute top-2 right-2 bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded text-xs font-medium">
        🌫️ Fog Mode: {visibleLineCount} lines visible
      </div>
    </div>
  );
};

export default FogOfCodeOverlay;