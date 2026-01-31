'use client';

import React from 'react';

interface TestCaseStatus {
  id: string;
  passed: boolean;
  weight: number;
}

interface EchoModeHandlerProps {
  output: string | null;
  testCaseStatuses: TestCaseStatus[];
  isExecuting?: boolean;
  enabled?: boolean;
  // Echo mode hides these
  errorMessage?: string;
  compilationError?: boolean;
  runtimeError?: boolean;
}

/**
 * Echo Mode Handler
 * No compiler or runtime error messages shown.
 * Only output and test case status displayed.
 */
const EchoModeHandler: React.FC<EchoModeHandlerProps> = ({
  output,
  testCaseStatuses,
  isExecuting = false,
  enabled = true,
  // These are intentionally hidden in echo mode
  errorMessage,
  compilationError,
  runtimeError,
}) => {
  if (!enabled) {
    // Normal mode - show everything
    return (
      <div className="bg-gray-800 rounded-lg p-4 mt-4">
        <h3 className="text-lg font-semibold text-white mb-3">Execution Results</h3>
        
        {isExecuting && (
          <div className="flex items-center text-blue-400 mb-3">
            <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full" />
            Running...
          </div>
        )}

        {compilationError && (
          <div className="bg-red-500/20 border border-red-500 rounded p-3 mb-3">
            <p className="text-red-400 font-medium">Compilation Error</p>
            <pre className="text-red-300 text-sm mt-2 whitespace-pre-wrap">{errorMessage}</pre>
          </div>
        )}

        {runtimeError && !compilationError && (
          <div className="bg-orange-500/20 border border-orange-500 rounded p-3 mb-3">
            <p className="text-orange-400 font-medium">Runtime Error</p>
            <pre className="text-orange-300 text-sm mt-2 whitespace-pre-wrap">{errorMessage}</pre>
          </div>
        )}

        {output !== null && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-400 mb-2">Output:</h4>
            <pre className="bg-gray-900 p-3 rounded text-green-400 text-sm whitespace-pre-wrap">
              {output || '(no output)'}
            </pre>
          </div>
        )}

        <div>
          <h4 className="text-sm font-medium text-gray-400 mb-2">Test Cases:</h4>
          <div className="grid grid-cols-5 gap-2">
            {testCaseStatuses.map((tc, index) => (
              <div
                key={tc.id}
                className={`p-2 rounded text-center ${
                  tc.passed
                    ? 'bg-green-500/20 text-green-400 border border-green-500'
                    : 'bg-red-500/20 text-red-400 border border-red-500'
                }`}
              >
                <div className="text-lg">{tc.passed ? '✓' : '✗'}</div>
                <div className="text-xs">#{index + 1}</div>
                <div className="text-xs opacity-75">{tc.weight}pts</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Echo mode - hide error messages
  return (
    <div className="bg-gray-800 rounded-lg p-4 mt-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-lg font-semibold text-white">Execution Results</h3>
        <span className="bg-blue-500/20 text-blue-400 px-3 py-1 rounded text-xs font-medium">
          🔇 Echo Mode
        </span>
      </div>

      {isExecuting && (
        <div className="flex items-center text-blue-400 mb-3">
          <div className="animate-spin mr-2 h-4 w-4 border-2 border-blue-400 border-t-transparent rounded-full" />
          Running...
        </div>
      )}

      {/* In Echo mode, errors are hidden - just show generic status */}
      {(compilationError || runtimeError) && !isExecuting && (
        <div className="bg-gray-700 rounded p-3 mb-3">
          <p className="text-gray-400 text-sm">
            Execution completed. Check test case results below.
          </p>
        </div>
      )}

      {output !== null && !compilationError && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-400 mb-2">Output:</h4>
          <pre className="bg-gray-900 p-3 rounded text-green-400 text-sm whitespace-pre-wrap max-h-40 overflow-auto">
            {output || '(no output)'}
          </pre>
        </div>
      )}

      <div>
        <h4 className="text-sm font-medium text-gray-400 mb-2">Test Cases:</h4>
        <div className="grid grid-cols-5 gap-2">
          {testCaseStatuses.map((tc, index) => (
            <div
              key={tc.id}
              className={`p-2 rounded text-center transition-all ${
                tc.passed
                  ? 'bg-green-500/20 text-green-400 border border-green-500'
                  : 'bg-red-500/20 text-red-400 border border-red-500'
              }`}
            >
              <div className="text-lg">{tc.passed ? '✓' : '✗'}</div>
              <div className="text-xs">#{index + 1}</div>
              <div className="text-xs opacity-75">{tc.weight}pts</div>
            </div>
          ))}
        </div>

        {testCaseStatuses.length > 0 && (
          <div className="mt-3 text-sm text-gray-400">
            Passed: {testCaseStatuses.filter((tc) => tc.passed).length} / {testCaseStatuses.length}
            <span className="mx-2">•</span>
            Score: {testCaseStatuses.filter((tc) => tc.passed).reduce((sum, tc) => sum + tc.weight, 0)} pts
          </div>
        )}
      </div>
    </div>
  );
};

export default EchoModeHandler;