import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/problems - Get problems (optionally filtered by contestId)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const contestId = searchParams.get('contestId');

    const where = contestId ? { contestId } : {};

    const problems = await prisma.problem.findMany({
      where,
      include: {
        testCases: true,
        contest: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return NextResponse.json(problems);
  } catch (error) {
    console.error('Error fetching problems:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problems' },
      { status: 500 }
    );
  }
}

// POST /api/problems - Create a new problem
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contestId, title, statement, difficulty, testCases } = body;

    // Validate required fields
    if (!contestId || !title || !statement) {
      return NextResponse.json(
        { error: 'Contest ID, title, and statement are required' },
        { status: 400 }
      );
    }

    // Check if contest exists
    const contest = await prisma.contest.findUnique({
      where: { id: contestId },
    });

    if (!contest) {
      return NextResponse.json(
        { error: 'Contest not found' },
        { status: 404 }
      );
    }

    // Create problem with test cases
    const problem = await prisma.problem.create({
      data: {
        contestId,
        title,
        statement,
        difficulty: difficulty || 'MEDIUM',
        testCases: testCases && testCases.length > 0
          ? {
              create: testCases.map((tc: any) => ({
                input: tc.input,
                expectedOutput: tc.expectedOutput,
                weight: tc.weight || 1,
                difficulty: tc.difficulty || 'EASY',
              })),
            }
          : undefined,
      },
      include: {
        testCases: true,
      },
    });

    return NextResponse.json(problem, { status: 201 });
  } catch (error) {
    console.error('Error creating problem:', error);
    return NextResponse.json(
      { error: 'Failed to create problem' },
      { status: 500 }
    );
  }
}
