'use client';

import React, { useState } from 'react';
import type { TestCase } from '@/types';

interface TestCaseEditorProps {
  problemId: string;
  testCases: TestCase[];
  onUpdate: () => void;
}

const TestCaseEditor: React.FC<TestCaseEditorProps> = ({ problemId, testCases: initialTestCases, onUpdate }) => {
  const [testCases, setTestCases] = useState(initialTestCases);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (index: number, field: keyof TestCase, value: string | number) => {
    const updatedTestCases = [...testCases];
    (updatedTestCases[index] as any)[field] = value;
    setTestCases(updatedTestCases);
  };

  const addTestCase = () => {
    setTestCases([...testCases, { 
      id: `new-${Date.now()}`,
      problemId,
      input: '', 
      expectedOutput: '', 
      weight: 1,
      difficulty: 'EASY',
    } as TestCase]);
  };

  const removeTestCase = async (index: number) => {
    const testCase = testCases[index];
    
    // If it's an existing test case, delete from server
    if (!testCase.id.startsWith('new-')) {
      try {
        const response = await fetch(`/api/testcases/${testCase.id}`, {
          method: 'DELETE',
        });
        if (!response.ok) {
          throw new Error('Failed to delete test case');
        }
      } catch (err) {
        console.error('Failed to delete test case:', err);
        return;
      }
    }
    
    setTestCases(testCases.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setIsSubmitting(true);
    setError(null);

    try {
      // Validate
      if (testCases.some(tc => !tc.input.trim() || !tc.expectedOutput.trim())) {
        throw new Error('All test cases must have input and expected output');
      }

      const response = await fetch(`/api/problems/${problemId}/testcases`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          testCases: testCases.map(tc => ({
            id: tc.id.startsWith('new-') ? undefined : tc.id,
            input: tc.input.trim(),
            expectedOutput: tc.expectedOutput.trim(),
            weight: Number(tc.weight),
            difficulty: tc.difficulty,
          })),
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to save test cases');
      }

      onUpdate();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
          {error}
        </div>
      )}

      {testCases.map((testCase, index) => (
        <div key={testCase.id} className="bg-gray-700/50 rounded-lg p-4 border border-gray-600">
          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-400 text-sm font-medium">
              Test Case {index + 1}
              {testCase.id.startsWith('new-') && (
                <span className="ml-2 text-xs text-green-400">(New)</span>
              )}
            </span>
            <button
              type="button"
              onClick={() => removeTestCase(index)}
              className="text-red-400 hover:text-red-300 text-sm"
            >
              Remove
            </button>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Input</label>
              <textarea
                value={testCase.input}
                onChange={(e) => handleInputChange(index, 'input', e.target.value)}
                placeholder="Test input..."
                rows={4}
                className="w-full bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none font-mono text-sm resize-none"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Expected Output</label>
              <textarea
                value={testCase.expectedOutput}
                onChange={(e) => handleInputChange(index, 'expectedOutput', e.target.value)}
                placeholder="Expected output..."
                rows={4}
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
                onChange={(e) => handleInputChange(index, 'weight', Number(e.target.value))}
                min={1}
                max={100}
                className="w-24 bg-gray-800 text-white px-3 py-2 rounded border border-gray-600 focus:border-purple-500 outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">Difficulty</label>
              <select
                value={testCase.difficulty}
                onChange={(e) => handleInputChange(index, 'difficulty', e.target.value)}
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

      <div className="flex items-center justify-between pt-4">
        <button
          type="button"
          onClick={addTestCase}
          className="text-purple-400 hover:text-purple-300 font-medium"
        >
          + Add Test Case
        </button>
        
        <button
          type="button"
          onClick={handleSave}
          disabled={isSubmitting}
          className={`px-6 py-2 rounded-lg font-medium transition-all ${
            isSubmitting
              ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
              : 'bg-purple-600 hover:bg-purple-700 text-white'
          }`}
        >
          {isSubmitting ? 'Saving...' : 'Save Test Cases'}
        </button>
      </div>
    </div>
  );
};

export default TestCaseEditor;