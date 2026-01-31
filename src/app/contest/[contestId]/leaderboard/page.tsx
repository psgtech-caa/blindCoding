'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useLeaderboard } from '@/hooks/useLeaderboard';
import LeaderboardTable from '@/components/leaderboard/LeaderboardTable';

export default function ContestLeaderboardPage() {
  const params = useParams();
  const contestId = params.contestId as string;
  
  const { 
    leaderboard, 
    contest, 
    loading, 
    error, 
    isLocked 
  } = useLeaderboard(contestId);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Error</h1>
          <p className="text-gray-400 mb-6">{error}</p>
          <Link href="/contest" className="text-purple-400 hover:text-purple-300">
            ← Back to Contests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Navigation */}
        <div className="flex items-center gap-4 mb-8">
          <Link href={`/contest/${contestId}`} className="text-purple-400 hover:text-purple-300">
            ← Back to Contest
          </Link>
        </div>

        {/* Header */}
        <div className="bg-gray-800 rounded-xl p-6 mb-8 border border-gray-700">
          <h1 className="text-3xl font-bold text-white mb-2">
            {contest?.name || 'Contest'} Leaderboard
          </h1>
          
          {isLocked && (
            <div className="flex items-center gap-2 text-yellow-400 mt-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                  d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="font-medium">
                Leaderboard is locked during the contest - only visible to admins
              </span>
            </div>
          )}
        </div>

        {/* Leaderboard Table */}
        {leaderboard && leaderboard.length > 0 ? (
          <LeaderboardTable entries={leaderboard} />
        ) : (
          <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
            <p className="text-gray-400 text-lg">No submissions yet</p>
            <p className="text-gray-500 text-sm mt-2">
              Participants will appear here once they make submissions
            </p>
          </div>
        )}
      </div>
    </div>
  );
}