'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import ContestForm from '@/components/admin/ContestForm';
import { createContest } from '@/lib/api';
import type { CreateContestData } from '@/types';

export default function CreateContestPage() {
  const router = useRouter();

  const handleSubmit = async (formData: CreateContestData) => {
    try {
      const contest = await createContest(formData);
      // Redirect to the contest edit page to add problems
      router.push(`/admin/contests/${contest.id}`);
    } catch (error: any) {
      throw new Error(error.message || 'Failed to create contest');
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 py-12">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin/contests" className="text-purple-400 hover:text-purple-300 text-sm mb-2 inline-block">
            ← Back to Contests
          </Link>
          <h1 className="text-3xl font-bold text-white">Create New Contest</h1>
          <p className="text-gray-400 mt-1">Set up a new blind coding contest</p>
        </div>

        {/* Form */}
        <div className="bg-gray-800 rounded-xl border border-gray-700 p-6">
          <ContestForm onSubmit={handleSubmit} />
        </div>
      </div>
    </div>
  );
}