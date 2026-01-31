import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateRollNumber, validateContestTiming } from '@/lib/validators';

// GET /api/participants - Get participant by roll number and contest
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contestId = searchParams.get('contestId');
    const rollNumber = searchParams.get('rollNumber');

    if (!contestId) {
      return NextResponse.json(
        { error: 'Contest ID is required' },
        { status: 400 }
      );
    }

    if (rollNumber) {
      // Get specific participant
      const participant = await db.participant.findUnique({
        where: {
          rollNumber_contestId: {
            rollNumber: rollNumber.toUpperCase(),
            contestId,
          },
        },
        include: {
          submissions: {
            orderBy: { createdAt: 'desc' },
            take: 10,
          },
        },
      });

      if (!participant) {
        return NextResponse.json(
          { error: 'Participant not found' },
          { status: 404 }
        );
      }

      return NextResponse.json(participant);
    }

    // Get all participants for contest
    const participants = await db.participant.findMany({
      where: { contestId },
      include: {
        _count: {
          select: { submissions: true },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    return NextResponse.json(participants);
  } catch (error) {
    console.error('Error fetching participants:', error);
    return NextResponse.json(
      { error: 'Failed to fetch participants' },
      { status: 500 }
    );
  }
}

// POST /api/participants - Join a contest
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contestId, rollNumber } = body;

    if (!contestId || !rollNumber) {
      return NextResponse.json(
        { error: 'Contest ID and roll number are required' },
        { status: 400 }
      );
    }

    // Get contest details
    const contest = await db.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    // Validate roll number format
    const rollValidation = validateRollNumber(
      rollNumber,
      contest.rollNumberPattern
    );

    if (!rollValidation.valid) {
      return NextResponse.json(
        { error: rollValidation.error },
        { status: 400 }
      );
    }

    // Check contest timing
    const timing = validateContestTiming(contest.startTime, contest.endTime);

    if (timing.status === 'after') {
      return NextResponse.json(
        { error: 'Contest has already ended' },
        { status: 400 }
      );
    }

    const normalizedRollNumber = rollNumber.trim().toUpperCase();

    // Check if already registered
    const existing = await db.participant.findUnique({
      where: {
        rollNumber_contestId: {
          rollNumber: normalizedRollNumber,
          contestId,
        },
      },
    });

    if (existing) {
      // Return existing participant (allow re-entry)
      return NextResponse.json(existing);
    }

    // Create new participant
    const participant = await db.participant.create({
      data: {
        rollNumber: normalizedRollNumber,
        contestId,
      },
    });

    return NextResponse.json(participant, { status: 201 });
  } catch (error) {
    console.error('Error joining contest:', error);
    return NextResponse.json(
      { error: 'Failed to join contest' },
      { status: 500 }
    );
  }
}