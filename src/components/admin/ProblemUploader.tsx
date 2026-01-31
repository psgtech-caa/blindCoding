'use client';

import React, { useState } from 'react';
import type { Difficulty } from '@/types';

interface ProblemUploaderProps {
  contestId: string;
  onProblemAdded: () => void;
}

const ProblemUploader: React.FC<ProblemUploaderProps> = ({ contestId, onProblemAdded }) => {
  const [title, setTitle] = useState('');
  const [statement, setStatement] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('MEDIUM');
  const [testCases, setTestCases] = useState([{ input: '', expectedOutput: '', weight: 1, difficulty: 'EASY' }]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddTestCase = () => {
    setTestCases([...testCases, { input: '', expectedOutput: '', weight: 1, difficulty: 'EASY' }]);
  };

  const handleRemoveTestCase = (index: number) => {
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleTestCaseChange = (index: number, field: string, value: string | number) => {
    const updatedTestCases = [...testCases];
    (updatedTestCases[index] as any)[field] = value;
    setTestCases(updatedTestCases);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!title.trim() || !statement.trim()) {
        throw new Error('Title and statement are required');
      }

      if (testCases.length === 0 || testCases.some(tc => !tc.input.trim() || !tc.expectedOutput.trim())) {
        throw new Error('At least one complete test case is required');
      }

      const response = await fetch('/api/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contestId,
          title: title.trim(),
          statement: statement.trim(),
          difficulty,
          testCases: testCases.map(tc => ({
            input: tc.input.trim(),
            expectedOutput: tc.expectedOutput.trim(),
            weight: Number(tc.weight),
            difficulty: tc.difficulty,
          })),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create problem');
      }

      // Reset form
      setTitle('');
      setStatement('');
      setDifficulty('MEDIUM');
      setTestCases([{ input: '', expectedOutput: '', weight: 1, difficulty: 'EASY' }]);
      
      onProblemAdded();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Problem Title *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g., Two Sum"
          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
          required
        />
      </div>

      {/* Statement */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Problem Statement * (Markdown supported)
        </label>
        <textarea
          value={statement}
          onChange={(e) => setStatement(e.target.value)}
          placeholder="Describe the problem here. You can use **markdown** formatting..."
          rows={8}
          className="w-full bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none resize-none font-mono text-sm"
          required
        />
      </div>

      {/* Difficulty */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Difficulty
        </label>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty)}
          className="bg-gray-700 text-white px-4 py-3 rounded-lg border border-gray-600 focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none"
        >
          <option value="EASY">Easy</option>
          <option value="MEDIUM">Medium</option>
          <option value="HARD">Hard</option>
        </select>
      </div>

      {/* Test Cases */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <label className="block text-sm font-medium text-gray-300">
            Test Cases *
          </label>
          <button
            type="button"
            onClick={handleAddTestCase}
            className="text-purple-400 hover:text-purple-300 text-sm"
          >
            + Add Test Case
          </button>
        </div>

        <div className="space-y-4">
          {testCases.map((testCase, index) => (
            <div key={index} className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
              <div className="flex items-center justify-between mb-3">
                <span className="text-gray-400 text-sm">Test Case {index + 1}</span>
                {testCases.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveTestCase(index)}
                    className="text-red-400 hover:text-red-300 text-sm"
                  >
                    Remove
                  </button>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Input</label>
                  <textarea
                    value={testCase.input}
                    onChange={(e) => handleTestCaseChange(index, 'input', e.target.value)}
                    placeholder="Test input..."
                    rows={3}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none font-mono text-sm resize-none"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Expected Output</label>
                  <textarea
                    value={testCase.expectedOutput}
                    onChange={(e) => handleTestCaseChange(index, 'expectedOutput', e.target.value)}
                    placeholder="Expected output..."
                    rows={3}
                    className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none font-mono text-sm resize-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mt-3">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Weight (points)</label>
                  <input
                    type="number"
                    value={testCase.weight}
                    onChange={(e) => handleTestCaseChange(index, 'weight', e.target.value)}
                    min={1}
                    max={100}
                    className="w-24 bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
                  <select
                    value={testCase.difficulty}
                    onChange={(e) => handleTestCaseChange(index, 'difficulty', e.target.value)}
                    className="bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none text-sm"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isSubmitting}
        className={`w-full py-3 rounded-lg font-bold transition-all ${
          isSubmitting
            ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
            : 'bg-green-600 hover:bg-green-700 text-white'
        }`}
      >
        {isSubmitting ? 'Adding Problem...' : 'Add Problem'}
      </button>
    </form>
  );
};

export default ProblemUploader;