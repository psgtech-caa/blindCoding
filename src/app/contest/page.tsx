'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { fetchContests } from '@/lib/api';
import type { Contest } from '@/types';
import { BLIND_MODE_LABELS, BLIND_MODE_DESCRIPTIONS } from '@/constants';

export default function ContestListPage() {
  const router = useRouter();
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [rollNumber, setRollNumber] = useState('');
  const [selectedContest, setSelectedContest] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadContests() {
      try {
        const data = await fetchContests();
        // Filter only active contests
        const activeContests = data.filter((c: any) => c.isActive);
        setContests(activeContests);
      } catch (err) {
        console.error('Failed to load contests:', err);
      } finally {
        setLoading(false);
      }
    }
    loadContests();
  }, []);

  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);

    if (now < start) {
      const diff = Math.floor((start.getTime() - now.getTime()) / 1000);
      const hours = Math.floor(diff / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      return {
        status: 'upcoming',
        label: 'Upcoming',
        sublabel: `Starts in ${hours}h ${minutes}m`,
        color: 'bg-blue-500',
        canJoin: false,
      };
    }
    if (now > end) {
      return {
        status: 'ended',
        label: 'Ended',
        sublabel: 'View leaderboard',
        color: 'bg-gray-500',
        canJoin: false,
      };
    }
    const remaining = Math.floor((end.getTime() - now.getTime()) / 1000);
    const hours = Math.floor(remaining / 3600);
    const minutes = Math.floor((remaining % 3600) / 60);
    return {
      status: 'live',
      label: 'Live Now',
      sublabel: `${hours}h ${minutes}m remaining`,
      color: 'bg-green-500 animate-pulse',
      canJoin: true,
    };
  };

  const handleJoinContest = async (contestId: string) => {
    if (!rollNumber.trim()) {
      setError('Please enter your Roll Number');
      return;
    }

    setError(null);
    setSelectedContest(contestId);
    
    // Navigate to contest with roll number as query param
    router.push(`/contest/${contestId}?rollNumber=${encodeURIComponent(rollNumber.trim().toUpperCase())}`);
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <Link href="/" className="text-purple-400 hover:text-purple-300 mb-4 inline-block">
            ← Back to Home
          </Link>
          <h1 className="text-4xl font-bold text-white mb-4">Join a Contest</h1>
          <p className="text-gray-400">
            Enter your Roll Number to participate in a blind coding contest
          </p>
        </div>

        {/* Roll Number Input */}
        <div className="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700">
          <label className="block text-sm font-medium text-gray-400 mb-2">
            Your Roll Number
          </label>
          <div className="flex gap-4">
            <input
              type="text"
              value={rollNumber}
              onChange={(e) => {
                setRollNumber(e.target.value.toUpperCase());
                setError(null);
              }}
              placeholder="e.g., 23MCA045"
              className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-lg tracking-wide"
            />
          </div>
          {error && (
            <p className="text-red-400 text-sm mt-2">{error}</p>
          )}
          <p className="text-gray-500 text-xs mt-2">
            Roll number is used for contest entry, submission tracking, and leaderboard ranking.
            One roll number can participate only once per contest.
          </p>
        </div>

        {/* Contests List */}
        {loading ? (
          <div className="text-center text-gray-400 py-12">
            <div className="animate-spin h-8 w-8 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
            Loading contests...
          </div>
        ) : contests.length === 0 ? (
          <div className="text-center text-gray-400 py-12 bg-gray-800 rounded-xl">
            <p className="text-lg">No active contests available</p>
            <p className="text-sm mt-2">Check back later for upcoming contests</p>
          </div>
        ) : (
          <div className="space-y-6">
            {contests.map((contest) => {
              const statusInfo = getContestStatus(contest);
              return (
                <div
                  key={contest.id}
                  className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500/50 transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h2 className="text-2xl font-bold text-white">{contest.name}</h2>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusInfo.color}`}>
                          {statusInfo.label}
                        </span>
                      </div>
                      
                      <p className="text-gray-400 text-sm mb-3">{statusInfo.sublabel}</p>
                      
                      <div className="flex flex-wrap gap-4 text-sm">
                        <div className="flex items-center text-gray-400">
                          <span className="text-purple-400 mr-2">Mode:</span>
                          {BLIND_MODE_LABELS[contest.blindMode]}
                        </div>
                        <div className="flex items-center text-gray-400">
                          <span className="text-purple-400 mr-2">Time:</span>
                          {new Date(contest.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - 
                          {new Date(contest.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>

                      {/* Mode description */}
                      <p className="text-gray-500 text-xs mt-3 italic">
                        {BLIND_MODE_DESCRIPTIONS[contest.blindMode]}
                      </p>
                    </div>

                    <div className="flex flex-col gap-2">
                      {statusInfo.canJoin ? (
                        <button
                          onClick={() => handleJoinContest(contest.id)}
                          disabled={!rollNumber.trim()}
                          className={`px-6 py-3 rounded-lg font-bold transition-all ${
                            rollNumber.trim()
                              ? 'bg-green-600 hover:bg-green-700 text-white'
                              : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          Join Contest
                        </button>
                      ) : statusInfo.status === 'ended' ? (
                        <Link
                          href={`/contest/${contest.id}/leaderboard`}
                          className="px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium text-center"
                        >
                          View Leaderboard
                        </Link>
                      ) : (
                        <div className="px-6 py-3 bg-blue-600/20 text-blue-400 rounded-lg font-medium text-center">
                          Starting Soon
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}