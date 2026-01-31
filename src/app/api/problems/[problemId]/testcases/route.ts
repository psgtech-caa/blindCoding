import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// PUT /api/problems/[problemId]/testcases - Update test cases for a problem
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ problemId: string }> }
) {
  try {
    const { problemId } = await params;
    const body = await request.json();
    const { testCases } = body;

    // Verify problem exists
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
    });

    if (!problem) {
      return NextResponse.json(
        { error: 'Problem not found' },
        { status: 404 }
      );
    }

    // Get existing test case IDs
    const existingTestCases = await prisma.testCase.findMany({
      where: { problemId },
      select: { id: true },
    });
    const existingIds = new Set<string>(existingTestCases.map((tc: { id: string }) => tc.id));

    // Process test cases
    const toCreate: any[] = [];
    const toUpdate: any[] = [];
    const incomingIds = new Set<string>();

    for (const tc of testCases) {
      if (tc.id && existingIds.has(tc.id)) {
        // Update existing
        incomingIds.add(tc.id);
        toUpdate.push({
          id: tc.id,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          weight: tc.weight,
          difficulty: tc.difficulty,
        });
      } else {
        // Create new
        toCreate.push({
          problemId,
          input: tc.input,
          expectedOutput: tc.expectedOutput,
          weight: tc.weight || 1,
          difficulty: tc.difficulty || 'EASY',
        });
      }
    }

    // Find test cases to delete
    const toDelete = Array.from(existingIds).filter(id => !incomingIds.has(id));

    // Execute updates in a transaction
    await prisma.$transaction(async (tx: any) => {
      // Delete removed test cases
      if (toDelete.length > 0) {
        await tx.testCase.deleteMany({
          where: { id: { in: toDelete } },
        });
      }

      // Update existing test cases
      for (const tc of toUpdate) {
        await tx.testCase.update({
          where: { id: tc.id },
          data: {
            input: tc.input,
            expectedOutput: tc.expectedOutput,
            weight: tc.weight,
            difficulty: tc.difficulty,
          },
        });
      }

      // Create new test cases
      if (toCreate.length > 0) {
        await tx.testCase.createMany({
          data: toCreate,
        });
      }
    });

    // Return updated test cases
    const updatedTestCases = await prisma.testCase.findMany({
      where: { problemId },
      orderBy: { createdAt: 'asc' },
    });

    return NextResponse.json(updatedTestCases);
  } catch (error) {
    console.error('Error updating test cases:', error);
    return NextResponse.json(
      { error: 'Failed to update test cases' },
      { status: 500 }
    );
  }
}
