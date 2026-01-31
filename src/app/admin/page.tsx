'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { getContests } from '@/lib/api';
import type { Contest } from '@/types';

export default function AdminDashboard() {
  const [contests, setContests] = useState<Contest[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    upcoming: 0,
    completed: 0,
  });

  useEffect(() => {
    loadContests();
  }, []);

  const loadContests = async () => {
    try {
      const data = await getContests();
      setContests(data);
      
      const now = new Date();
      setStats({
        total: data.length,
        active: data.filter(c => new Date(c.startTime) <= now && new Date(c.endTime) >= now).length,
        upcoming: data.filter(c => new Date(c.startTime) > now).length,
        completed: data.filter(c => new Date(c.endTime) < now).length,
      });
    } catch (error) {
      console.error('Failed to fetch contests:', error);
    } finally {
      setLoading(false);
    }
  };

  const getContestStatus = (contest: Contest) => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    
    if (now < start) return { label: 'Upcoming', color: 'bg-blue-500' };
    if (now > end) return { label: 'Completed', color: 'bg-gray-500' };
    return { label: 'Active', color: 'bg-green-500' };
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Manage contests, problems, and participants</p>
          </div>
          <Link
            href="/admin/contests/create"
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Contest
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-white">{stats.total}</div>
            <div className="text-gray-400">Total Contests</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-green-400">{stats.active}</div>
            <div className="text-gray-400">Active Now</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-blue-400">{stats.upcoming}</div>
            <div className="text-gray-400">Upcoming</div>
          </div>
          <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
            <div className="text-3xl font-bold text-gray-400">{stats.completed}</div>
            <div className="text-gray-400">Completed</div>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Link href="/admin/contests" className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-purple-400">Manage Contests</h3>
            <p className="text-gray-400 text-sm mt-1">View, edit, and delete contests</p>
          </Link>
          <Link href="/admin/problems" className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-purple-400">Manage Problems</h3>
            <p className="text-gray-400 text-sm mt-1">Upload and configure problems</p>
          </Link>
          <Link href="/admin/leaderboard" className="bg-gray-800 rounded-xl p-6 border border-gray-700 hover:border-purple-500 transition-colors group">
            <h3 className="text-lg font-semibold text-white group-hover:text-purple-400">Manual Scoring</h3>
            <p className="text-gray-400 text-sm mt-1">Review and score submissions</p>
          </Link>
        </div>

        {/* Recent Contests */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-700">
            <h2 className="text-xl font-bold text-white">Recent Contests</h2>
          </div>
          
          {loading ? (
            <div className="p-8 text-center">
              <div className="animate-spin h-8 w-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : contests.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No contests yet. Create your first contest!
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-700/50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Blind Mode</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Participants</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {contests.slice(0, 5).map((contest) => {
                  const status = getContestStatus(contest);
                  return (
                    <tr key={contest.id} className="hover:bg-gray-700/30">
                      <td className="px-6 py-4 text-white font-medium">{contest.name}</td>
                      <td className="px-6 py-4 text-gray-400">{contest.blindMode.replace('_', ' ')}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs text-white ${status.color}`}>
                          {status.label}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {(contest as any)._count?.participants || 0}
                      </td>
                      <td className="px-6 py-4">
                        <Link 
                          href={`/admin/contests/${contest.id}`}
                          className="text-purple-400 hover:text-purple-300"
                        >
                          Manage →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}