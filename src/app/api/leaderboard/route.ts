import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { rankParticipants } from '@/lib/scoring';

// GET /api/leaderboard - Get leaderboard for a contest
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contestId = searchParams.get('contestId');

    if (!contestId) {
      return NextResponse.json(
        { error: 'Contest ID is required' },
        { status: 400 }
      );
    }

    // Get contest to check visibility settings
    const contest = await db.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    const now = new Date();
    const contestEnded = now > contest.endTime;

    // Check if leaderboard should be visible
    if (!contestEnded && !contest.showLeaderboard) {
      return NextResponse.json(
        { error: 'Leaderboard is hidden during this contest' },
        { status: 403 }
      );
    }

    if (contestEnded && !contest.leaderboardUnlocked) {
      return NextResponse.json(
        { error: 'Leaderboard has not been unlocked yet' },
        { status: 403 }
      );
    }

    // Get all participants with their best scores
    const participants = await db.participant.findMany({
      where: { contestId },
      select: {
        id: true,
        rollNumber: true,
        bestScore: true,
        bestTestsPassed: true,
        bestSubmissionTime: true,
        manualLogicScore: true,
        manualStructureScore: true,
        manualEdgeCaseScore: true,
      },
    });

    // Calculate total scores including manual scores (if contest ended)
    const participantsWithTotalScore = participants.map((p) => {
      let totalScore = p.bestScore;

      // Add manual scores if contest has ended
      if (contestEnded) {
        totalScore += (p.manualLogicScore || 0);
        totalScore += (p.manualStructureScore || 0);
        totalScore += (p.manualEdgeCaseScore || 0);
      }

      return {
        rollNumber: p.rollNumber,
        score: totalScore,
        testsPassed: p.bestTestsPassed,
        bestSubmissionTime: p.bestSubmissionTime,
      };
    });

    // Rank participants
    const rankedParticipants = rankParticipants(participantsWithTotalScore);

    // Format for leaderboard display
    const leaderboard = rankedParticipants.map((p) => ({
      rank: p.rank,
      rollNumber: p.rollNumber,
      testsPassed: p.testsPassed,
      totalScore: p.score,
      bestSubmissionTime: p.bestSubmissionTime
        ? new Date(p.bestSubmissionTime).toTimeString().split(' ')[0]
        : null,
    }));

    return NextResponse.json({
      contestId,
      contestName: contest.name,
      isLive: !contestEnded,
      entries: leaderboard,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json(
      { error: 'Failed to fetch leaderboard' },
      { status: 500 }
    );
  }
}