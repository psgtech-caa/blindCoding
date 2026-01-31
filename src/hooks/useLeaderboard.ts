import { useEffect, useState, useCallback, useRef } from 'react';
import { getLeaderboard } from '@/lib/api';
import { subscribeToEvent, joinContestRoom, leaveContestRoom, initSocket } from '@/lib/socket';
import { LEADERBOARD_REFRESH_INTERVAL } from '@/constants';
import type { LeaderboardEntry } from '@/types';

interface UseLeaderboardOptions {
  contestId: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  useWebSocket?: boolean;
}

interface UseLeaderboardReturn {
  leaderboard: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
  isLive: boolean;
  contestName: string | null;
  refresh: () => Promise<void>;
  getRank: (rollNumber: string) => number | null;
  getEntry: (rollNumber: string) => LeaderboardEntry | null;
}

export function useLeaderboard({
  contestId,
  autoRefresh = true,
  refreshInterval = LEADERBOARD_REFRESH_INTERVAL,
  useWebSocket = true,
}: UseLeaderboardOptions): UseLeaderboardReturn {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [contestName, setContestName] = useState<string | null>(null);

  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Fetch leaderboard data
  const fetchData = useCallback(async () => {
    try {
      setError(null);
      const data = await getLeaderboard(contestId);
      setLeaderboard(data.entries || []);
      setIsLive(data.isLive || false);
      setContestName(data.contestName || null);
    } catch (err: any) {
      if (err.message?.includes('hidden') || err.message?.includes('unlocked')) {
        setError(err.message);
      } else {
        setError('Failed to fetch leaderboard');
      }
    } finally {
      setLoading(false);
    }
  }, [contestId]);

  // Initial load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Set up auto-refresh polling
  useEffect(() => {
    if (!autoRefresh || !isLive) return;

    refreshTimerRef.current = setInterval(fetchData, refreshInterval);

    return () => {
      if (refreshTimerRef.current) {
        clearInterval(refreshTimerRef.current);
      }
    };
  }, [autoRefresh, isLive, refreshInterval, fetchData]);

  // Set up WebSocket for real-time updates
  useEffect(() => {
    if (!useWebSocket || !isLive) return;

    // Initialize socket and join contest room
    initSocket();
    joinContestRoom(contestId);

    // Subscribe to leaderboard updates
    const unsubscribe = subscribeToEvent('leaderboard:update', (payload) => {
      if (payload.contestId === contestId) {
        // Map payload entries to full leaderboard entries
        setLeaderboard((prev) => {
          const newEntries = payload.entries.map((e, index) => ({
            rank: e.rank,
            rollNumber: e.rollNumber,
            testsPassed: e.testsPassed || 0,
            totalScore: e.score,
            bestSubmissionTime: prev.find((p) => p.rollNumber === e.rollNumber)?.bestSubmissionTime,
          }));
          return newEntries;
        });
      }
    });

    return () => {
      unsubscribe();
      leaveContestRoom(contestId);
    };
  }, [contestId, useWebSocket, isLive]);

  // Get rank for a specific roll number
  const getRank = useCallback((rollNumber: string): number | null => {
    const entry = leaderboard.find(
      (e) => e.rollNumber.toUpperCase() === rollNumber.toUpperCase()
    );
    return entry?.rank ?? null;
  }, [leaderboard]);

  // Get full entry for a specific roll number
  const getEntry = useCallback((rollNumber: string): LeaderboardEntry | null => {
    return leaderboard.find(
      (e) => e.rollNumber.toUpperCase() === rollNumber.toUpperCase()
    ) ?? null;
  }, [leaderboard]);

  return {
    leaderboard,
    loading,
    error,
    isLive,
    contestName,
    refresh: fetchData,
    getRank,
    getEntry,
  };
}

export default useLeaderboard;