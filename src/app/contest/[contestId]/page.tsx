'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useContest } from '@/hooks/useContest';
import { joinContest } from '@/lib/api';
import ContestTimer from '@/components/contest/ContestTimer';
import { BLIND_MODE_LABELS, BLIND_MODE_DESCRIPTIONS, MESSAGES } from '@/constants';

export default function ContestEntryPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const contestId = params.contestId as string;
  const rollNumberFromUrl = searchParams.get('rollNumber');

  const [rollNumber, setRollNumber] = useState(rollNumberFromUrl || '');
  const [isJoining, setIsJoining] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);

  const { contest, loading, error, status, participant, join } = useContest({
    contestId,
    rollNumber: rollNumberFromUrl || undefined,
  });

  // Auto-join if roll number in URL and contest is active
  useEffect(() => {
    if (rollNumberFromUrl && status === 'during' && !participant && !isJoining) {
      handleJoin();
    }
  }, [rollNumberFromUrl, status, participant]);

  const handleJoin = async () => {
    if (!rollNumber.trim()) {
      setJoinError('Please enter your Roll Number');
      return;
    }

    setIsJoining(true);
    setJoinError(null);

    try {
      const success = await join(rollNumber.trim().toUpperCase());
      if (success) {
        // Navigate to editor
        router.push(`/contest/${contestId}/editor?rollNumber=${encodeURIComponent(rollNumber.trim().toUpperCase())}`);
      }
    } catch (err: any) {
      setJoinError(err.message || 'Failed to join contest');
    } finally {
      setIsJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading contest...</p>
        </div>
      </div>
    );
  }

  if (error || !contest) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Contest Not Found</h1>
          <p className="text-gray-400 mb-6">{error || 'The contest you\'re looking for doesn\'t exist.'}</p>
          <Link href="/contest" className="text-purple-400 hover:text-purple-300">
            ← Back to Contests
          </Link>
        </div>
      </div>
    );
  }

  // If already joined and contest is active, redirect to editor
  if (participant && status === 'during') {
    router.push(`/contest/${contestId}/editor?rollNumber=${encodeURIComponent(participant.rollNumber)}`);
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-2xl mx-auto px-4">
        {/* Back Link */}
        <Link href="/contest" className="text-purple-400 hover:text-purple-300 mb-8 inline-block">
          ← Back to Contests
        </Link>

        {/* Contest Card */}
        <div className="bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6">
            <h1 className="text-3xl font-bold text-white mb-2">{contest.name}</h1>
            {contest.description && (
              <p className="text-purple-100">{contest.description}</p>
            )}
          </div>

          {/* Status Banner */}
          {status === 'before' && (
            <div className="bg-blue-500/20 border-b border-blue-500/30 p-4 text-center">
              <p className="text-blue-400 font-medium">{MESSAGES.CONTEST_NOT_STARTED}</p>
              <p className="text-blue-300 text-sm mt-1">
                Starts at {new Date(contest.startTime).toLocaleString()}
              </p>
            </div>
          )}

          {status === 'after' && (
            <div className="bg-gray-700 border-b border-gray-600 p-4 text-center">
              <p className="text-gray-400 font-medium">{MESSAGES.CONTEST_ENDED}</p>
              <Link href={`/contest/${contestId}/leaderboard`} className="text-purple-400 hover:text-purple-300 text-sm">
                View Leaderboard →
              </Link>
            </div>
          )}

          {status === 'during' && (
            <div className="bg-green-500/20 border-b border-green-500/30 p-4">
              <div className="flex items-center justify-between">
                <span className="text-green-400 font-medium flex items-center">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2" />
                  Contest is Live!
                </span>
                <ContestTimer endTime={contest.endTime} size="sm" />
              </div>
            </div>
          )}

          {/* Contest Details */}
          <div className="p-6 space-y-6">
            {/* Blind Mode Info */}
            <div className="bg-gray-700/50 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-white mb-2">
                {BLIND_MODE_LABELS[contest.blindMode]} Mode
              </h3>
              <p className="text-gray-400 text-sm">
                {BLIND_MODE_DESCRIPTIONS[contest.blindMode]}
              </p>
            </div>

            {/* Timing Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-400">Start Time:</span>
                <p className="text-white font-medium">
                  {new Date(contest.startTime).toLocaleString()}
                </p>
              </div>
              <div>
                <span className="text-gray-400">End Time:</span>
                <p className="text-white font-medium">
                  {new Date(contest.endTime).toLocaleString()}
                </p>
              </div>
            </div>

            {/* Join Form - Only show during contest */}
            {status === 'during' && (
              <div className="border-t border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-white mb-4">Enter Contest</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Your Roll Number
                    </label>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => {
                        setRollNumber(e.target.value.toUpperCase());
                        setJoinError(null);
                      }}
                      placeholder="e.g., 23MCA045"
                      className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-lg tracking-wide"
                      disabled={isJoining}
                    />
                    {joinError && (
                      <p className="text-red-400 text-sm mt-2">{joinError}</p>
                    )}
                  </div>

                  <button
                    onClick={handleJoin}
                    disabled={isJoining || !rollNumber.trim()}
                    className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
                      isJoining || !rollNumber.trim()
                        ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                        : 'bg-green-600 hover:bg-green-700 text-white'
                    }`}
                  >
                    {isJoining ? (
                      <span className="flex items-center justify-center">
                        <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Joining...
                      </span>
                    ) : (
                      'Start Coding →'
                    )}
                  </button>

                  <p className="text-gray-500 text-xs text-center">
                    One roll number can participate only once per contest
                  </p>
                </div>
              </div>
            )}

            {/* View Leaderboard Button - After Contest */}
            {status === 'after' && (
              <div className="border-t border-gray-700 pt-6">
                <Link
                  href={`/contest/${contestId}/leaderboard`}
                  className="block w-full text-center py-4 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-bold transition-colors"
                >
                  View Final Leaderboard
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}