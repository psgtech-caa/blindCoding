import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { validateContestData } from '@/lib/validators';

// GET /api/contests - Fetch all contests
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    const contests = await db.contest.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      include: {
        problems: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            order: true,
          },
          orderBy: { order: 'asc' },
        },
        _count: {
          select: { participants: true },
        },
      },
      orderBy: { startTime: 'desc' },
    });

    // Add status to each contest
    const contestsWithStatus = contests.map((contest) => {
      const now = new Date();
      let status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';

      if (now < contest.startTime) {
        status = 'SCHEDULED';
      } else if (now > contest.endTime) {
        status = 'COMPLETED';
      } else {
        status = 'IN_PROGRESS';
      }

      return {
        ...contest,
        status,
        participantCount: contest._count.participants,
      };
    });

    return NextResponse.json(contestsWithStatus);
  } catch (error) {
    console.error('Error fetching contests:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contests' },
      { status: 500 }
    );
  }
}

// POST /api/contests - Create a new contest
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      description,
      startTime,
      endTime,
      blindMode,
      rollNumberPattern,
      fogVisibleLines,
      vanishTimeSeconds,
    } = body;

    // Validate input
    const validation = validateContestData({
      name,
      startTime,
      endTime,
      blindMode: blindMode || 'FOG_OF_CODE',
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const newContest = await db.contest.create({
      data: {
        name,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        blindMode: blindMode || 'FOG_OF_CODE',
        rollNumberPattern: rollNumberPattern || '^[0-9]{2}[A-Z]{3}[0-9]{3}$',
        fogVisibleLines: fogVisibleLines || 5,
        vanishTimeSeconds: vanishTimeSeconds || 30,
      },
    });

    return NextResponse.json(newContest, { status: 201 });
  } catch (error) {
    console.error('Error creating contest:', error);
    return NextResponse.json(
      { error: 'Failed to create contest' },
      { status: 500 }
    );
  }
}