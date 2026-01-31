'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getContests } from '@/lib/api';
import type { Contest, Problem } from '@/types';

export default function AdminProblemsPage() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      const data = await getContests();
      setContests(data);
    } catch (error) {
      console.error('Error fetching contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalProblems = contests.reduce((sum, c) => sum + ((c as any).problems?.length || 0), 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
            ← Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-white">Manage Problems</h1>
          <p className="text-gray-400 mt-1">
            {totalProblems} problem{totalProblems !== 1 ? 's' : ''} across {contests.length} contest{contests.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Info Card */}
        <div className="bg-blue-500/20 border border-blue-500/30 rounded-xl p-6 mb-8">
          <h3 className="text-blue-400 font-semibold mb-2">💡 Managing Problems</h3>
          <p className="text-blue-300/80 text-sm">
            Problems are associated with specific contests. To add or edit problems, navigate to the contest 
            detail page and use the Problems tab. This ensures problems are properly linked to their contest.
          </p>
        </div>

        {/* Contest Problem Overview */}
        <div className="space-y-4">
          {contests.map((contest) => {
            const problems = (contest as any).problems || [];
            return (
              <div key={contest.id} className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-semibold">{contest.name}</h3>
                    <span className="text-gray-400 text-sm">
                      {problems.length} problem{problems.length !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <Link
                    href={`/admin/contests/${contest.id}`}
                    className="text-purple-400 hover:text-purple-300 text-sm"
                  >
                    Manage Problems →
                  </Link>
                </div>

                {problems.length > 0 ? (
                  <table className="w-full">
                    <thead className="bg-gray-700/50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-400">#</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-400">Title</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-400">Difficulty</th>
                        <th className="px-4 py-2 text-left text-xs font-semibold text-gray-400">Test Cases</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                      {problems.map((problem: Problem, index: number) => (
                        <tr key={problem.id} className="hover:bg-gray-700/30">
                          <td className="px-4 py-3 text-gray-500 text-sm">{index + 1}</td>
                          <td className="px-4 py-3 text-white">{problem.title}</td>
                          <td className="px-4 py-3">
                            <span className={`text-xs px-2 py-1 rounded ${
                              problem.difficulty === 'EASY' ? 'bg-green-500/20 text-green-400' :
                              problem.difficulty === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {problem.difficulty}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-gray-400">
                            {(problem as any).testCases?.length || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="p-6 text-center text-gray-500">
                    No problems added yet
                  </div>
                )}
              </div>
            );
          })}

          {contests.length === 0 && (
            <div className="bg-gray-800 rounded-xl p-12 text-center border border-gray-700">
              <p className="text-gray-400 mb-4">No contests created yet</p>
              <Link
                href="/admin/contests/create"
                className="text-purple-400 hover:text-purple-300"
              >
                Create your first contest →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}