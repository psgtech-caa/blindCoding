import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/problems/[problemId] - Get a specific problem
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ problemId: string }> }
) {
  try {
    const { problemId } = await params;

    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: {
        testCases: true,
        contest: {
          select: {
            id: true,
            name: true,
            blindMode: true,
          },
        },
      },
    });

    if (!problem) {
      return NextResponse.json(
        { error: 'Problem not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(problem);
  } catch (error) {
    console.error('Error fetching problem:', error);
    return NextResponse.json(
      { error: 'Failed to fetch problem' },
      { status: 500 }
    );
  }
}

// PUT /api/problems/[problemId] - Update a problem
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ problemId: string }> }
) {
  try {
    const { problemId } = await params;
    const body = await request.json();
    const { title, statement, difficulty } = body;

    const problem = await prisma.problem.update({
      where: { id: problemId },
      data: {
        ...(title && { title }),
        ...(statement && { statement }),
        ...(difficulty && { difficulty }),
      },
      include: {
        testCases: true,
      },
    });

    return NextResponse.json(problem);
  } catch (error) {
    console.error('Error updating problem:', error);
    return NextResponse.json(
      { error: 'Failed to update problem' },
      { status: 500 }
    );
  }
}

// DELETE /api/problems/[problemId] - Delete a problem
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ problemId: string }> }
) {
  try {
    const { problemId } = await params;

    // Delete associated test cases first
    await prisma.testCase.deleteMany({
      where: { problemId },
    });

    // Delete the problem
    await prisma.problem.delete({
      where: { id: problemId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting problem:', error);
    return NextResponse.json(
      { error: 'Failed to delete problem' },
      { status: 500 }
    );
  }
}
