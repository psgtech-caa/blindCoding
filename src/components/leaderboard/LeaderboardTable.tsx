'use client';

import React from 'react';
import type { LeaderboardEntry } from '@/types';

interface LeaderboardTableProps {
  entries: LeaderboardEntry[];
  currentRollNumber?: string;
  showManualScore?: boolean;
}

const LeaderboardTable: React.FC<LeaderboardTableProps> = ({ 
  entries, 
  currentRollNumber,
  showManualScore = false,
}) => {
  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="flex items-center justify-center w-8 h-8 bg-yellow-500 text-black rounded-full font-bold">
          🥇
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="flex items-center justify-center w-8 h-8 bg-gray-300 text-black rounded-full font-bold">
          🥈
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="flex items-center justify-center w-8 h-8 bg-amber-600 text-white rounded-full font-bold">
          🥉
        </span>
      );
    }
    return (
      <span className="flex items-center justify-center w-8 h-8 bg-gray-700 text-gray-300 rounded-full font-medium">
        {rank}
      </span>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-400';
    if (score >= 50) return 'text-yellow-400';
    if (score >= 20) return 'text-orange-400';
    return 'text-red-400';
  };

  if (entries.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700">
        <p className="text-gray-400">No entries to display</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
      <table className="w-full">
        <thead>
          <tr className="bg-gray-700/50 text-left">
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 w-20">Rank</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-300">Roll Number</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-center">Tests Passed</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-center">Auto Score</th>
            {showManualScore && (
              <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-center">Manual Score</th>
            )}
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-center">Penalties</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-center">Final Score</th>
            <th className="px-6 py-4 text-sm font-semibold text-gray-300 text-right">Best Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-700">
          {entries.map((entry) => {
            const isCurrentUser = currentRollNumber === entry.rollNumber;
            
            return (
              <tr 
                key={entry.rollNumber}
                className={`transition-colors ${
                  isCurrentUser 
                    ? 'bg-purple-500/20 border-l-4 border-l-purple-500' 
                    : 'hover:bg-gray-700/30'
                }`}
              >
                <td className="px-6 py-4">
                  {getRankBadge(entry.rank)}
                </td>
                <td className="px-6 py-4">
                  <span className={`font-medium ${isCurrentUser ? 'text-purple-400' : 'text-white'}`}>
                    {entry.rollNumber}
                  </span>
                  {isCurrentUser && (
                    <span className="ml-2 text-xs text-purple-400">(You)</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center">
                  <span className="text-gray-300">{entry.testsPassed}</span>
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={getScoreColor(entry.autoScore || 0)}>
                    {entry.autoScore?.toFixed(1) || '0.0'}
                  </span>
                  <span className="text-gray-500 text-sm">/60</span>
                </td>
                {showManualScore && (
                  <td className="px-6 py-4 text-center">
                    <span className={getScoreColor(entry.manualScore || 0)}>
                      {entry.manualScore?.toFixed(1) || '-'}
                    </span>
                    <span className="text-gray-500 text-sm">/40</span>
                  </td>
                )}
                <td className="px-6 py-4 text-center">
                  {entry.penalty > 0 ? (
                    <span className="text-red-400">-{entry.penalty}</span>
                  ) : (
                    <span className="text-gray-500">0</span>
                  )}
                </td>
                <td className="px-6 py-4 text-center">
                  <span className={`text-lg font-bold ${getScoreColor(entry.totalScore)}`}>
                    {entry.totalScore.toFixed(1)}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="text-gray-400 text-sm">
                    {entry.bestSubmissionTime 
                      ? new Date(entry.bestSubmissionTime).toLocaleTimeString()
                      : '-'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default LeaderboardTable;