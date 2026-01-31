import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { executeWithTestCases } from '@/lib/puter';
import { calculateAutoScore, calculatePenalty, getScoreBreakdown, selectBestSubmission } from '@/lib/scoring';
import { validateSubmission, validateContestTiming, validateLanguage } from '@/lib/validators';
import { PenaltyType } from '@/types';

// GET /api/submissions - Get submissions for a participant
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const participantId = searchParams.get('participantId');
    const problemId = searchParams.get('problemId');

    if (!participantId) {
      return NextResponse.json(
        { error: 'Participant ID is required' },
        { status: 400 }
      );
    }

    const where: any = { participantId };
    if (problemId) {
      where.problemId = problemId;
    }

    const submissions = await db.submission.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(submissions);
  } catch (error) {
    console.error('Error fetching submissions:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions' },
      { status: 500 }
    );
  }
}

// POST /api/submissions - Submit code for evaluation
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { rollNumber, contestId, problemId, code, language } = body;

    // Validate input
    const submissionValidation = validateSubmission(rollNumber, code, contestId, problemId);
    if (!submissionValidation.valid) {
      return NextResponse.json(
        { error: submissionValidation.error },
        { status: 400 }
      );
    }

    const languageValidation = validateLanguage(language);
    if (!languageValidation.valid) {
      return NextResponse.json(
        { error: languageValidation.error },
        { status: 400 }
      );
    }

    // Get contest and verify timing
    const contest = await db.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    const timing = validateContestTiming(contest.startTime, contest.endTime);
    if (!timing.canSubmit) {
      return NextResponse.json(
        { error: timing.message },
        { status: 400 }
      );
    }

    // Get participant
    const participant = await db.participant.findUnique({
      where: {
        rollNumber_contestId: {
          rollNumber: rollNumber.toUpperCase(),
          contestId,
        },
      },
    });

    if (!participant) {
      return NextResponse.json(
        { error: 'Participant not registered for this contest' },
        { status: 400 }
      );
    }

    // Get problem with test cases
    const problem = await db.problem.findUnique({
      where: { id: problemId },
      include: {
        testCases: true,
      },
    });

    if (!problem) {
      return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
    }

    // Execute code against test cases
    const testCaseInputs = problem.testCases.map((tc) => ({
      id: tc.id,
      input: tc.input,
      expectedOutput: tc.expectedOutput,
      weight: tc.weight,
      timeLimit: tc.timeLimit,
      memoryLimit: tc.memoryLimit,
    }));

    const executionResult = await executeWithTestCases(
      code,
      language.toUpperCase() as 'C' | 'CPP' | 'JAVA' | 'PYTHON',
      testCaseInputs
    );

    // Calculate scores
    const totalWeight = problem.testCases.reduce((sum, tc) => sum + tc.weight, 0);
    const testResults = executionResult.testResults.map((tr) => ({
      weight: testCaseInputs.find((tc) => tc.id === tr.testCaseId)?.weight || 0,
      passed: tr.passed,
    }));

    const autoScore = calculateAutoScore(testResults, totalWeight);
    const penalties: PenaltyType[] = executionResult.penalties as PenaltyType[];
    const totalPenalty = calculatePenalty(penalties);
    const finalScore = Math.max(0, autoScore - totalPenalty);

    // Create submission
    const submission = await db.submission.create({
      data: {
        participantId: participant.id,
        problemId,
        code,
        language: language.toUpperCase(),
        compiled: executionResult.compiled,
        runtimeError: executionResult.runtimeError,
        timeout: executionResult.timeout,
        testsPassed: executionResult.testsPassed,
        totalTests: executionResult.totalTests,
        autoScore: Math.round(autoScore),
        penalties: JSON.stringify(penalties),
        totalPenalty,
        finalScore: Math.round(finalScore),
        executionTime: executionResult.executionTime,
        memoryUsed: executionResult.memoryUsed,
        errorMessage: executionResult.errorMessage,
      },
    });

    // Update best submission for participant
    const allSubmissions = await db.submission.findMany({
      where: { participantId: participant.id },
      orderBy: { createdAt: 'asc' },
    });

    const bestSubmission = selectBestSubmission(
      allSubmissions.map((s) => ({
        ...s,
        createdAt: new Date(s.createdAt),
      }))
    );

    if (bestSubmission) {
      // Mark best submission
      await db.submission.updateMany({
        where: { participantId: participant.id },
        data: { isBest: false },
      });

      await db.submission.update({
        where: { id: bestSubmission.id },
        data: { isBest: true },
      });

      // Update participant best scores
      await db.participant.update({
        where: { id: participant.id },
        data: {
          bestScore: bestSubmission.finalScore,
          bestTestsPassed: bestSubmission.testsPassed,
          bestSubmissionTime: bestSubmission.createdAt,
          lastActiveAt: new Date(),
        },
      });
    }

    // Return result in the specified format
    const result = {
      submission,
      result: {
        roll_number: rollNumber.toUpperCase(),
        compiled: executionResult.compiled,
        runtime_error: executionResult.runtimeError,
        tests_passed: executionResult.testsPassed,
        total_tests: executionResult.totalTests,
        score: Math.round(finalScore),
        penalties,
        best_submission_time: new Date().toTimeString().split(' ')[0],
      },
    };

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Error creating submission:', error);
    return NextResponse.json(
      { error: 'Failed to submit code' },
      { status: 500 }
    );
  }
}