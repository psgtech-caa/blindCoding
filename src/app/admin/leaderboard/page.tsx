'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getContests, getLeaderboard } from '@/lib/api';
import LeaderboardTable from '@/components/leaderboard/LeaderboardTable';
import type { Contest, LeaderboardEntry } from '@/types';

export default function AdminLeaderboardPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [selectedContest, setSelectedContest] = useState<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(false);

  useEffect(() => {
    loadContests();
  }, []);

  useEffect(() => {
    if (selectedContest) {
      loadLeaderboard(selectedContest);
    }
  }, [selectedContest]);

  const loadContests = async () => {
    try {
      const data = await getContests();
      setContests(data);
      // Auto-select first completed or active contest
      const activeOrCompleted = data.filter((c: Contest) => new Date(c.startTime) <= new Date());
      if (activeOrCompleted.length > 0) {
        setSelectedContest(activeOrCompleted[0].id);
      }
    } catch (error) {
      console.error('Error fetching contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLeaderboard = async (contestId: string) => {
    setLoadingLeaderboard(true);
    try {
      const data = await getLeaderboard(contestId, true); // Admin mode
      setLeaderboard(data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const handleUpdateManualScore = async (participantId: string, submissionId: string, manualScore: number) => {
    try {
      const response = await fetch(`/api/submissions/${submissionId}/manual-score`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ manualScore }),
      });

      if (!response.ok) {
        throw new Error('Failed to update score');
      }

      // Reload leaderboard
      await loadLeaderboard(selectedContest);
    } catch (error) {
      console.error('Error updating manual score:', error);
      alert('Failed to update manual score');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-white">Leaderboard & Manual Scoring</h1>
          <p className="text-gray-400 mt-1">Review submissions and assign manual scores</p>
        </div>

        {/* Contest Selector */}
        <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 mb-8">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Select Contest
          </label>
          <select
            value={selectedContest}
            onChange={(e) => setSelectedContest(e.target.value)}
            className="bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none w-full max-w-md"
          >
            <option value="">-- Select a Contest --</option>
            {contests.map((contest) => {
              const now = new Date();
              const isActive = new Date(contest.startTime) <= now && new Date(contest.endTime) >= now;
              const isCompleted = new Date(contest.endTime) < now;
              return (
                <option key={contest.id} value={contest.id}>
                  {contest.name} {isActive ? '(Active)' : isCompleted ? '(Completed)' : '(Upcoming)'}
                </option>
              );
            })}
          </select>
        </div>

        {/* Leaderboard */}
        {selectedContest ? (
          loadingLeaderboard ? (
            <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700">
              <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : leaderboard.length > 0 ? (
            <div className="space-y-6">
              <LeaderboardTable entries={leaderboard} showManualScore />

              {/* Manual Scoring Section */}
              <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
                <h2 className="text-xl font-bold text-white mb-4">Manual Scoring</h2>
                <p className="text-gray-400 mb-4 text-sm">
                  Click on a participant below to view their code and assign a manual score (0-40 points).
                </p>
                <div className="space-y-3">
                  {leaderboard.map((entry) => (
                    <div
                      key={entry.rollNumber}
                      className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg border border-gray-600"
                    >
                      <div>
                        <span className="text-white font-medium">{entry.rollNumber}</span>
                        <span className="text-gray-400 ml-4">
                          Auto: <span className="text-green-400">{entry.autoScore?.toFixed(1) || 0}</span> / 60
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <label className="text-gray-400 text-sm">Manual Score:</label>
                          <input
                            type="number"
                            min={0}
                            max={40}
                            defaultValue={entry.manualScore || 0}
                            onBlur={(e) => {
                              const score = Math.min(40, Math.max(0, Number(e.target.value)));
                              if (score !== entry.manualScore && entry.submissionId) {
                                handleUpdateManualScore(entry.participantId || '', entry.submissionId, score);
                              }
                            }}
                            className="w-20 bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none"
                          />
                          <span className="text-gray-500">/ 40</span>
                        </div>
                        <Link
                          href={`/admin/submissions/${entry.submissionId}`}
                          className="text-purple-400 hover:text-purple-300 text-sm"
                        >
                          View Code →
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700">
              <p className="text-gray-400">No submissions yet for this contest</p>
            </div>
          )
        ) : (
          <div className="bg-gray-800 rounded-xl p-8 text-center border border-gray-700">
            <p className="text-gray-400">Select a contest to view its leaderboard</p>
          </div>
        )}
      </div>
    </div>
  );
}