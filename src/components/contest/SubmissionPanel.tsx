'use client';

import React, { useState } from 'react';
import type { Language, Submission, PenaltyType } from '@/types';

interface SubmissionPanelProps {
  onSubmit: (code: string, language: Language) => Promise<Submission | null>;
  disabled?: boolean;
  lastSubmission?: Submission | null;
}

const SubmissionPanel: React.FC<SubmissionPanelProps> = ({
  onSubmit,
  disabled = false,
  lastSubmission,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Submission | null>(lastSubmission || null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (code: string, language: Language) => {
    if (disabled || isSubmitting) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const submission = await onSubmit(code, language);
      if (submission) {
        setResult(submission);
      }
    } catch (err: any) {
      setError(err.message || 'Submission failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Submission</h3>
        {isSubmitting && (
          <div className="flex items-center text-blue-400">
            <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full" />
            Submitting...
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-500/20 border border-red-500 rounded p-3 mb-4">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {result && (
        <div className="space-y-3">
          {/* Score Summary */}
          <div className={`p-4 rounded-lg ${
            result.finalScore >= 50 ? 'bg-green-500/20 border border-green-500' :
            result.finalScore >= 20 ? 'bg-yellow-500/20 border border-yellow-500' :
            'bg-red-500/20 border border-red-500'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-white">
                {result.finalScore} pts
              </span>
              <span className="text-gray-300">
                {result.testsPassed} / {result.totalTests} tests passed
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-700 p-3 rounded">
              <div className="text-gray-400">Compiled</div>
              <div className={result.compiled ? 'text-green-400' : 'text-red-400'}>
                {result.compiled ? '✓ Yes' : '✗ No'}
              </div>
            </div>

            <div className="bg-gray-700 p-3 rounded">
              <div className="text-gray-400">Runtime Error</div>
              <div className={!result.runtimeError ? 'text-green-400' : 'text-red-400'}>
                {result.runtimeError ? '✗ Yes' : '✓ No'}
              </div>
            </div>

            <div className="bg-gray-700 p-3 rounded">
              <div className="text-gray-400">Auto Score</div>
              <div className="text-white">{result.autoScore} / 60</div>
            </div>

            <div className="bg-gray-700 p-3 rounded">
              <div className="text-gray-400">Penalties</div>
              <div className="text-orange-400">-{result.totalPenalty}</div>
            </div>
          </div>

          {/* Penalties breakdown */}
          {result.penalties && (result.penalties as unknown as PenaltyType[]).length > 0 && (
            <div className="bg-orange-500/10 border border-orange-500/30 rounded p-3">
              <div className="text-sm text-orange-400 font-medium mb-1">Penalties Applied:</div>
              <div className="flex flex-wrap gap-2">
                {(result.penalties as unknown as PenaltyType[]).map((penalty, index) => (
                  <span
                    key={index}
                    className="bg-orange-500/20 text-orange-300 px-2 py-1 rounded text-xs"
                  >
                    {formatPenalty(penalty)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Submission time */}
          <div className="text-xs text-gray-500 text-right">
            Submitted at {new Date(result.createdAt).toLocaleTimeString()}
          </div>
        </div>
      )}

      {!result && !isSubmitting && (
        <div className="text-gray-400 text-center py-8">
          Submit your code to see results here
        </div>
      )}

      {disabled && (
        <div className="bg-gray-700 rounded p-3 mt-4">
          <p className="text-gray-400 text-sm text-center">
            Submissions are currently disabled
          </p>
        </div>
      )}
    </div>
  );
};

function formatPenalty(penalty: PenaltyType): string {
  const labels: Record<PenaltyType, string> = {
    COMPILATION_ERROR: 'Compilation Error (-10)',
    RUNTIME_ERROR: 'Runtime Error (-5)',
    TIMEOUT: 'Timeout (-10)',
  };
  return labels[penalty] || penalty;
}

export default SubmissionPanel;