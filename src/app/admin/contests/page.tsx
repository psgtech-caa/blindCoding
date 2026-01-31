'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getContests, deleteContest } from '@/lib/api';
import type { Contest } from '@/types';
import { BLIND_MODE_LABELS } from '@/constants';

export default function AdminContestsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      const data = await getContests();
      setContests(data);
    } catch (error) {
      console.error('Failed to fetch contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (contestId: string, contestName: string) => {
    if (!confirm(`Are you sure you want to delete "${contestName}"? This action cannot be undone.`)) {
      return;
    }

    setDeleting(contestId);
    try {
      await deleteContest(contestId);
      setContests(contests.filter(c => c.id !== contestId));
    } catch (error) {
      console.error('Failed to delete contest:', error);
      alert('Failed to delete contest');
    } finally {
      setDeleting(null);
    }
  };

  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    
    if (now < start) return { label: 'Upcoming', color: 'text-blue-400 bg-blue-400/20' };
    if (now > end) return { label: 'Completed', color: 'text-gray-400 bg-gray-400/20' };
    return { label: 'Active', color: 'text-green-400 bg-green-400/20' };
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
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link href="/admin" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
              ← Back to Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-white">Manage Contests</h1>
          </div>
          <Link
            href="/admin/contests/create"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            + New Contest
          </Link>
        </div>

        {/* Contests Table */}
        {contests.length === 0 ? (
          <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
            <p className="text-gray-400 mb-4">No contests created yet</p>
            <Link
              href="/admin/contests/create"
              className="text-purple-400 hover:text-purple-300"
            >
              Create your first contest →
            </Link>
          </div>
        ) : (
          <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Blind Mode</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Schedule</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Problems</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-300">Participants</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {contests.map((contest) => {
                  const status = getContestStatus(contest);
                  return (
                    <tr key={contest.id} className="hover:bg-gray-700/30">
                      <td className="px-6 py-4">
                        <Link 
                          href={`/admin/contests/${contest.id}`}
                          className="text-white font-medium hover:text-purple-400"
                        >
                          {contest.name}
                        </Link>
                        {contest.description && (
                          <p className="text-gray-500 text-sm truncate max-w-xs">{contest.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {BLIND_MODE_LABELS[contest.blindMode]}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-gray-400 text-sm">
                          <div>{new Date(contest.startTime).toLocaleDateString()}</div>
                          <div className="text-gray-500">
                            {new Date(contest.startTime).toLocaleTimeString()} - {new Date(contest.endTime).toLocaleTimeString()}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {(contest as any).problems?.length || 0}
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {(contest as any)._count?.participants || 0}
                      </td>
                      <td className="px-6 py-4 text-right space-x-3">
                        <Link
                          href={`/admin/contests/${contest.id}`}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          Edit
                        </Link>
                        <Link
                          href={`/contest/${contest.id}/leaderboard`}
                          className="text-blue-400 hover:text-blue-300"
                        >
                          Leaderboard
                        </Link>
                        <button
                          onClick={() => handleDelete(contest.id, contest.name)}
                          disabled={deleting === contest.id}
                          className="text-red-400 hover:text-red-300 disabled:opacity-50"
                        >
                          {deleting === contest.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}