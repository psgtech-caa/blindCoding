'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { fetchContests } from '@/lib/api';
import type { Contest } from '@/types';
import { BLIND_MODE_LABELS } from '@/constants';

export default function HomePage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadContests() {
      try {
        const data = await fetchContests();
        setContests(data);
      } catch (error) {
        console.error('Failed to load contests:', error);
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

    if (now < start) return { status: 'upcoming', label: 'Upcoming', color: 'bg-blue-500' };
    if (now > end) return { status: 'ended', label: 'Ended', color: 'bg-gray-500' };
    return { status: 'live', label: 'Live Now', color: 'bg-green-500 animate-pulse' };
  };

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 to-blue-900/50" />
        <div className="relative max-w-7xl mx-auto px-4 py-24 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-5xl md:text-6xl font-extrabold text-white mb-6">
              Blind Coding
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-400">
                Contest Platform
              </span>
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
              Test your coding skills under unique blind conditions.
              <br />
              <span className="text-purple-400 font-medium">
                "This contest rewards thinking under uncertainty — not perfect code."
              </span>
            </p>
            <Link
              href="/contest"
              className="inline-flex items-center px-8 py-4 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-lg transition-colors text-lg"
            >
              Enter Contest
              <svg className="ml-2 w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Blind Coding Modes</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-4xl mb-4">🌫️</div>
            <h3 className="text-xl font-bold text-white mb-2">Fog of Code</h3>
            <p className="text-gray-400">
              Only the current function or last N lines are visible. The rest is masked in fog.
            </p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-4xl mb-4">🔇</div>
            <h3 className="text-xl font-bold text-white mb-2">Echo Mode</h3>
            <p className="text-gray-400">
              No compiler or runtime error messages. Only output and test case status shown.
            </p>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-4xl mb-4">⏳</div>
            <h3 className="text-xl font-bold text-white mb-2">Vanishing Code</h3>
            <p className="text-gray-400">
              Code lines disappear after a fixed time. No scrolling back allowed.
            </p>
          </div>
        </div>
      </div>

      {/* Active Contests */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-white text-center mb-12">Contests</h2>
        
        {loading ? (
          <div className="text-center text-gray-400">Loading contests...</div>
        ) : contests.length === 0 ? (
          <div className="text-center text-gray-400">No contests available</div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {contests.map((contest) => {
              const statusInfo = getContestStatus(contest);
              return (
                <div
                  key={contest.id}
                  className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition-colors"
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-xl font-bold text-white">{contest.name}</h3>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusInfo.color}`}>
                      {statusInfo.label}
                    </span>
                  </div>
                  
                  <div className="space-y-2 text-sm text-gray-400 mb-4">
                    <div className="flex items-center">
                      <span className="w-20">Mode:</span>
                      <span className="text-purple-400">{BLIND_MODE_LABELS[contest.blindMode]}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20">Starts:</span>
                      <span>{new Date(contest.startTime).toLocaleString()}</span>
                    </div>
                    <div className="flex items-center">
                      <span className="w-20">Ends:</span>
                      <span>{new Date(contest.endTime).toLocaleString()}</span>
                    </div>
                  </div>

                  <Link
                    href={`/contest/${contest.id}`}
                    className={`block w-full text-center py-2 rounded-lg font-medium transition-colors ${
                      statusInfo.status === 'live'
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : statusInfo.status === 'upcoming'
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-600 hover:bg-gray-700 text-gray-300'
                    }`}
                  >
                    {statusInfo.status === 'live' ? 'Join Now' : 
                     statusInfo.status === 'upcoming' ? 'View Details' : 'View Results'}
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          <p>Blind Coding Contest Platform</p>
          <p className="text-sm mt-2">Powered by Puter.js • No server-side execution required</p>
        </div>
      </footer>
    </div>
  );
}