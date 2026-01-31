'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { useContest } from '@/hooks/useContest';
import { useAutoSave } from '@/hooks/useAutoSave';
import ContestTimer from '@/components/contest/ContestTimer';
import ProblemStatement from '@/components/contest/ProblemStatement';
import LanguageSelector from '@/components/contest/LanguageSelector';
import SubmissionPanel from '@/components/contest/SubmissionPanel';
import FogOfCodeOverlay from '@/components/editor/FogOfCodeOverlay';
import VanishingCodeOverlay from '@/components/editor/VanishingCodeOverlay';
import EchoModeHandler from '@/components/editor/EchoModeHandler';
import { DEFAULT_CODE_TEMPLATES, LANGUAGE_MONACO_IDS } from '@/constants';
import type { Language, Problem, Submission } from '@/types';

// Dynamic import for Monaco Editor (client-side only)
const MonacoEditor = dynamic(() => import('@/components/editor/MonacoEditor'), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-gray-800">
      <div className="text-gray-400">Loading editor...</div>
    </div>
  ),
});

export default function ContestEditorPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const contestId = params.contestId as string;
  const rollNumber = searchParams.get('rollNumber');

  const [code, setCode] = useState('');
  const [language, setLanguage] = useState<Language>('PYTHON');
  const [cursorLine, setCursorLine] = useState(0);
  const [selectedProblem, setSelectedProblem] = useState<Problem | null>(null);
  const [lastSubmission, setLastSubmission] = useState<Submission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [executionResult, setExecutionResult] = useState<any>(null);

  // Hooks
  const { 
    contest, 
    participant, 
    loading, 
    error, 
    status, 
    isReadOnly,
    submit,
    refresh 
  } = useContest({ 
    contestId, 
    rollNumber: rollNumber || undefined 
  });

  const autoSave = useAutoSave({
    participantId: participant?.id || '',
    problemId: selectedProblem?.id || '',
    enabled: !!participant && !!selectedProblem && status === 'during',
  });

  // Initialize code with template or saved code
  useEffect(() => {
    if (autoSave.savedCode) {
      setCode(autoSave.savedCode);
      if (autoSave.savedLanguage) {
        setLanguage(autoSave.savedLanguage);
      }
    } else {
      setCode(DEFAULT_CODE_TEMPLATES[language]);
    }
  }, [autoSave.savedCode, autoSave.savedLanguage]);

  // Set default problem when contest loads
  useEffect(() => {
    if (contest?.problems && contest.problems.length > 0 && !selectedProblem) {
      setSelectedProblem(contest.problems[0]);
    }
  }, [contest?.problems, selectedProblem]);

  // Redirect if not registered
  useEffect(() => {
    if (!loading && !participant && rollNumber) {
      // Try to join
      router.push(`/contest/${contestId}?rollNumber=${rollNumber}`);
    }
  }, [loading, participant, rollNumber, contestId, router]);

  // Handle code change
  const handleCodeChange = useCallback((newCode: string) => {
    setCode(newCode);
    autoSave.save(newCode, language);
  }, [language, autoSave]);

  // Handle language change
  const handleLanguageChange = useCallback((newLanguage: Language) => {
    setLanguage(newLanguage);
    if (!code || code === DEFAULT_CODE_TEMPLATES[language]) {
      setCode(DEFAULT_CODE_TEMPLATES[newLanguage]);
    }
  }, [code, language]);

  // Handle submission
  const handleSubmit = async () => {
    if (!selectedProblem || isSubmitting || isReadOnly) return;

    setIsSubmitting(true);
    try {
      const result = await submit(code, language, selectedProblem.id);
      if (result) {
        setLastSubmission(result);
        setExecutionResult({
          testResults: [], // Would come from actual execution
          compiled: result.compiled,
          runtimeError: result.runtimeError,
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle contest end
  const handleTimeUp = useCallback(() => {
    refresh();
  }, [refresh]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-gray-400">Loading contest...</p>
        </div>
      </div>
    );
  }

  if (error || !contest) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-400 mb-4">Error</h1>
          <p className="text-gray-400 mb-6">{error || 'Failed to load contest'}</p>
          <Link href="/contest" className="text-purple-400 hover:text-purple-300">
            ← Back to Contests
          </Link>
        </div>
      </div>
    );
  }

  if (!participant) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-yellow-400 mb-4">Not Registered</h1>
          <p className="text-gray-400 mb-6">You need to register to participate in this contest.</p>
          <Link 
            href={`/contest/${contestId}`}
            className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-medium"
          >
            Register Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">
      {/* Top Bar */}
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href={`/contest/${contestId}`} className="text-gray-400 hover:text-white">
              ← Exit
            </Link>
            <h1 className="text-lg font-bold text-white">{contest.name}</h1>
            <span className="text-sm text-gray-400">
              Roll: <span className="text-purple-400">{participant.rollNumber}</span>
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Auto-save indicator */}
            {autoSave.isSaving && (
              <span className="text-xs text-gray-500">Saving...</span>
            )}
            {autoSave.lastSaved && !autoSave.isSaving && (
              <span className="text-xs text-gray-500">
                Saved {autoSave.lastSaved.toLocaleTimeString()}
              </span>
            )}

            {/* Timer */}
            <ContestTimer 
              endTime={contest.endTime} 
              onTimeUp={handleTimeUp}
              size="md" 
            />
          </div>
        </div>
      </div>

      {/* Read-only Banner */}
      {isReadOnly && (
        <div className="bg-red-500/20 border-b border-red-500/30 px-4 py-2 text-center">
          <span className="text-red-400 font-medium">
            {status === 'before' ? 'Contest has not started yet' : 'Contest has ended - Editor is read-only'}
          </span>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Problem Statement */}
        <div className="w-1/3 border-r border-gray-700 overflow-y-auto p-4">
          {/* Problem Tabs */}
          {contest.problems && contest.problems.length > 1 && (
            <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
              {contest.problems.map((problem, index) => (
                <button
                  key={problem.id}
                  onClick={() => setSelectedProblem(problem)}
                  className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap ${
                    selectedProblem?.id === problem.id
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  Problem {index + 1}
                </button>
              ))}
            </div>
          )}

          {/* Problem Content */}
          {selectedProblem ? (
            <ProblemStatement
              title={selectedProblem.title}
              statement={selectedProblem.statement}
              difficulty={selectedProblem.difficulty}
              testCaseCount={selectedProblem.testCases?.length}
              maxScore={60}
            />
          ) : (
            <div className="text-gray-400 text-center py-8">
              No problem selected
            </div>
          )}
        </div>

        {/* Right Panel - Editor & Results */}
        <div className="flex-1 flex flex-col">
          {/* Editor Toolbar */}
          <div className="bg-gray-800 border-b border-gray-700 px-4 py-2 flex items-center justify-between">
            <LanguageSelector
              selectedLanguage={language}
              onLanguageChange={handleLanguageChange}
              disabled={isReadOnly}
            />

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || isReadOnly || !selectedProblem}
              className={`px-6 py-2 rounded-lg font-bold transition-all ${
                isSubmitting || isReadOnly || !selectedProblem
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isSubmitting ? 'Submitting...' : 'Submit Code'}
            </button>
          </div>

          {/* Code Editor */}
          <div className="flex-1 relative">
            <MonacoEditor
              value={code}
              onChange={handleCodeChange}
              language={LANGUAGE_MONACO_IDS[language]}
              options={{
                readOnly: isReadOnly,
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                automaticLayout: true,
              }}
            />

            {/* Blind Mode Overlays */}
            {contest.blindMode === 'FOG_OF_CODE' && (
              <FogOfCodeOverlay
                code={code}
                cursorLine={cursorLine}
                visibleLineCount={contest.fogVisibleLines || 5}
                enabled={status === 'during'}
              />
            )}

            {contest.blindMode === 'VANISHING_CODE' && (
              <VanishingCodeOverlay
                code={code}
                vanishTimeSeconds={contest.vanishTimeSeconds || 30}
                enabled={status === 'during'}
              />
            )}
          </div>

          {/* Results Panel */}
          <div className="h-64 overflow-y-auto border-t border-gray-700">
            {contest.blindMode === 'ECHO' ? (
              <EchoModeHandler
                output={executionResult?.output || null}
                testCaseStatuses={executionResult?.testResults?.map((tr: any) => ({
                  id: tr.testCaseId,
                  passed: tr.passed,
                  weight: tr.points,
                })) || []}
                isExecuting={isSubmitting}
                enabled={true}
                compilationError={lastSubmission?.compiled === false}
                runtimeError={lastSubmission?.runtimeError}
              />
            ) : (
              <div className="p-4">
                <SubmissionPanel
                  onSubmit={async (submittedCode, submittedLang) => {
                    if (!selectedProblem) return null;
                    return await submit(submittedCode, submittedLang, selectedProblem.id);
                  }}
                  disabled={isReadOnly}
                  lastSubmission={lastSubmission}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}