'use client';

import React from 'react';
import { DIFFICULTY_COLORS } from '@/constants';
import type { Difficulty } from '@/types';

interface ProblemStatementProps {
  title: string;
  statement: string;
  difficulty: Difficulty;
  testCaseCount?: number;
  maxScore?: number;
}

/**
 * Problem Statement Component
 * Displays the problem description with markdown support
 */
const ProblemStatement: React.FC<ProblemStatementProps> = ({
  title,
  statement,
  difficulty,
  testCaseCount,
  maxScore,
}) => {
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${DIFFICULTY_COLORS[difficulty]}`}>
          {difficulty}
        </span>
      </div>

      {/* Meta info */}
      <div className="flex gap-4 mb-4 text-sm text-gray-400">
        {testCaseCount !== undefined && (
          <span>📝 {testCaseCount} test cases</span>
        )}
        {maxScore !== undefined && (
          <span>🏆 {maxScore} points max</span>
        )}
      </div>

      {/* Divider */}
      <hr className="border-gray-700 mb-4" />

      {/* Problem Statement */}
      <div className="prose prose-invert max-w-none">
        <div 
          className="text-gray-300 leading-relaxed whitespace-pre-wrap"
          dangerouslySetInnerHTML={{ 
            __html: formatMarkdown(statement) 
          }}
        />
      </div>
    </div>
  );
};

/**
 * Simple markdown formatter for problem statements
 */
function formatMarkdown(text: string): string {
  return text
    // Code blocks
    .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-gray-900 p-3 rounded my-2 overflow-x-auto"><code>$2</code></pre>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-gray-700 px-1 rounded">$1</code>')
    // Bold
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    // Headers
    .replace(/^### (.+)$/gm, '<h4 class="text-lg font-semibold text-white mt-4 mb-2">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 class="text-xl font-semibold text-white mt-4 mb-2">$1</h3>')
    // Lists
    .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
    // Line breaks
    .replace(/\n\n/g, '<br/><br/>');
}

export default ProblemStatement;