import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

interface RouteParams {
  params: { contestId: string };
}

// GET /api/contests/[contestId] - Get single contest with details
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { contestId } = params;

    const contest = await db.contest.findUnique({
      where: { id: contestId },
      include: {
        problems: {
          include: {
            testCases: {
              select: {
                id: true,
                weight: true,
                difficulty: true,
                isHidden: true,
                timeLimit: true,
                memoryLimit: true,
                // Don't include input/expectedOutput for hidden test cases
              },
            },
          },
          orderBy: { order: 'asc' },
        },
        _count: {
          select: { participants: true },
        },
      },
    });

    if (!contest) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    // Determine contest status
    const now = new Date();
    let status: 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
    let remainingTime: number | undefined;

    if (now < contest.startTime) {
      status = 'SCHEDULED';
    } else if (now > contest.endTime) {
      status = 'COMPLETED';
    } else {
      status = 'IN_PROGRESS';
      remainingTime = Math.floor((contest.endTime.getTime() - now.getTime()) / 1000);
    }

    return NextResponse.json({
      ...contest,
      status,
      remainingTime,
      participantCount: contest._count.participants,
    });
  } catch (error) {
    console.error('Error fetching contest:', error);
    return NextResponse.json(
      { error: 'Failed to fetch contest' },
      { status: 500 }
    );
  }
}

// PUT /api/contests/[contestId] - Update contest
export async function PUT(request: NextRequest, { params }: RouteParams) {
  try {
    const { contestId } = params;
    const body = await request.json();

    // Check if contest exists
    const existing = await db.contest.findUnique({
      where: { id: contestId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    // Check if contest has started - limit what can be changed
    const now = new Date();
    if (now >= existing.startTime) {
      // Contest has started, only allow certain updates
      const allowedFields = ['leaderboardUnlocked', 'showLeaderboard', 'isActive'];
      const updateData: any = {};

      for (const field of allowedFields) {
        if (body[field] !== undefined) {
          updateData[field] = body[field];
        }
      }

      if (Object.keys(updateData).length === 0) {
        return NextResponse.json(
          { error: 'Cannot modify contest after it has started' },
          { status: 400 }
        );
      }

      const updated = await db.contest.update({
        where: { id: contestId },
        data: updateData,
      });

      return NextResponse.json(updated);
    }

    // Contest hasn't started, allow full update
    const updated = await db.contest.update({
      where: { id: contestId },
      data: {
        name: body.name,
        description: body.description,
        startTime: body.startTime ? new Date(body.startTime) : undefined,
        endTime: body.endTime ? new Date(body.endTime) : undefined,
        blindMode: body.blindMode,
        rollNumberPattern: body.rollNumberPattern,
        fogVisibleLines: body.fogVisibleLines,
        vanishTimeSeconds: body.vanishTimeSeconds,
        showLeaderboard: body.showLeaderboard,
        isActive: body.isActive,
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error updating contest:', error);
    return NextResponse.json(
      { error: 'Failed to update contest' },
      { status: 500 }
    );
  }
}

// DELETE /api/contests/[contestId] - Delete contest
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const { contestId } = params;

    // Check if contest exists
    const existing = await db.contest.findUnique({
      where: { id: contestId },
    });

    if (!existing) {
      return NextResponse.json({ error: 'Contest not found' }, { status: 404 });
    }

    // Check if contest has started
    const now = new Date();
    if (now >= existing.startTime) {
      return NextResponse.json(
        { error: 'Cannot delete contest after it has started' },
        { status: 400 }
      );
    }

    await db.contest.delete({
      where: { id: contestId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting contest:', error);
    return NextResponse.json(
      { error: 'Failed to delete contest' },
      { status: 500 }
    );
  }
}
