'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getContest, updateContest, deleteContest } from '@/lib/api';
import ContestForm from '@/components/admin/ContestForm';
import ProblemUploader from '@/components/admin/ProblemUploader';
import TestCaseEditor from '@/components/admin/TestCaseEditor';
import type { Contest, Problem, CreateContestData } from '@/types';

export default function AdminContestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const contestId = params.contestId as string;

  const [contest, setContest] = useState<Contest | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'details' | 'problems' | 'participants'>('details');
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);

  const loadContest = useCallback(async () => {
    try {
      const data = await getContest(contestId);
      setContest(data);
      if (data.problems && data.problems.length > 0 && !selectedProblem) {
        setSelectedProblem(data.problems[0]);
      }
    } catch (error) {
      console.error('Failed to fetch contest:', error);
    } finally {
      setLoading(false);
    }
  }, [contestId, selectedProblem]);

  useEffect(() => {
    loadContest();
  }, [loadContest]);

  const handleUpdateContest = async (data: CreateContestData) => {
    try {
      await updateContest(contestId, data);
      await loadContest();
    } catch (error: any) {
      throw new Error(error.message || 'Failed to update contest');
    }
  };

  const handleDeleteContest = async () => {
    if (!confirm('Are you sure you want to delete this contest? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteContest(contestId);
      router.push('/admin/contests');
    } catch (error) {
      console.error('Failed to delete contest:', error);
      alert('Failed to delete contest');
    }
  };

  const handleProblemAdded = async () => {
    await loadContest();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Contest Not Found</h1>
          <Link href="/admin/contests" className="text-purple-400 hover:text-purple-300">
            ← Back to Contests
          </Link>
        </div>
      </div>
    );
  }

  const getContestStatus = () => {
    const now = new Date();
    const start = new Date(contest.startTime);
    const end = new Date(contest.endTime);
    
    if (now < start) return { label: 'Upcoming', color: 'text-blue-400 bg-blue-400/20' };
    if (now > end) return { label: 'Completed', color: 'text-gray-400 bg-gray-400/20' };
    return { label: 'Active', color: 'text-green-400 bg-green-400/20' };
  };

  const status = getContestStatus();

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin/contests" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
            ← Back to Contests
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">{contest.name}</h1>
              <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-medium ${status.color}`}>
                {status.label}
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href={`/contest/${contestId}`}
                className="text-gray-400 hover:text-white px-4 py-2 border border-gray-600 rounded-lg"
                target="_blank"
              >
                View Public Page →
              </Link>
              <button
                onClick={handleDeleteContest}
                className="text-red-400 hover:text-red-300 px-4 py-2 border border-red-500/30 rounded-lg"
              >
                Delete Contest
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'details'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Contest Details
          </button>
          <button
            onClick={() => setActiveTab('problems')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'problems'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Problems ({contest.problems?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('participants')}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeTab === 'participants'
                ? 'bg-purple-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
          >
            Participants ({(contest as any)._count?.participants || (contest as any).participants?.length || 0})
          </button>
        </div>

        {/* Tab Content */}
        <div className="bg-gray-800 rounded-xl border border-gray-700">
          {activeTab === 'details' && (
            <div className="p-6">
              <ContestForm
                onSubmit={handleUpdateContest}
                initialData={contest}
                isEdit
              />
            </div>
          )}

          {activeTab === 'problems' && (
            <div className="p-6 space-y-6">
              {/* Problem Uploader */}
              <div>
                <h3 className="text-lg font-semibold text-white mb-4">Add Problem</h3>
                <ProblemUploader
                  contestId={contestId}
                  onProblemAdded={handleProblemAdded}
                />
              </div>

              {/* Existing Problems */}
              {contest.problems && contest.problems.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Existing Problems</h3>
                  <div className="space-y-4">
                    {contest.problems.map((problem, index) => (
                      <div
                        key={problem.id}
                        className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                          selectedProblem?.id === problem.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-gray-600 bg-gray-700/50 hover:border-gray-500'
                        }`}
                        onClick={() => setSelectedProblem(problem)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-purple-400 font-mono text-sm">Problem {index + 1}</span>
                            <h4 className="text-white font-medium">{problem.title}</h4>
                            <span className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${
                              problem.difficulty === 'EASY' ? 'bg-green-500/20 text-green-400' :
                              problem.difficulty === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                              'bg-red-500/20 text-red-400'
                            }`}>
                              {problem.difficulty}
                            </span>
                          </div>
                          <span className="text-gray-400 text-sm">
                            {problem.testCases?.length || 0} test cases
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Test Case Editor */}
              {selectedProblem && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">
                    Test Cases for: {selectedProblem.title}
                  </h3>
                  <TestCaseEditor
                    problemId={selectedProblem.id}
                    testCases={selectedProblem.testCases || []}
                    onUpdate={loadContest}
                  />
                </div>
              )}
            </div>
          )}

          {activeTab === 'participants' && (
            <div className="p-6">
              {(contest as any).participants?.length > 0 ? (
                <table className="w-full">
                  <thead className="bg-gray-700/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Roll Number</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Joined At</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Submissions</th>
                      <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Best Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700">
                    {(contest as any).participants?.map((participant: any) => (
                      <tr key={participant.id} className="hover:bg-gray-700/30">
                        <td className="px-4 py-3 text-white font-mono">{participant.rollNumber}</td>
                        <td className="px-4 py-3 text-gray-400">
                          {new Date(participant.joinedAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3 text-gray-400">
                          {participant.submissions?.length || 0}
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-green-400 font-medium">
                            {participant.submissions?.[0]?.finalScore?.toFixed(1) || '-'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="text-center py-12 text-gray-400">
                  No participants have joined yet
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}