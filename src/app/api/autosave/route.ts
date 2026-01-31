import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/autosave - Get auto-saved code
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const participantId = searchParams.get('participantId');
    const problemId = searchParams.get('problemId');

    if (!participantId || !problemId) {
      return NextResponse.json(
        { error: 'Participant ID and Problem ID are required' },
        { status: 400 }
      );
    }

    const autoSave = await db.autoSave.findUnique({
      where: {
        participantId_problemId: {
          participantId,
          problemId,
        },
      },
    });

    if (!autoSave) {
      return NextResponse.json(
        { error: 'No saved code found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      code: autoSave.code,
      language: autoSave.language,
      savedAt: autoSave.savedAt,
    });
  } catch (error) {
    console.error('Error fetching auto-save:', error);
    return NextResponse.json(
      { error: 'Failed to fetch saved code' },
      { status: 500 }
    );
  }
}

// POST /api/autosave - Auto-save code
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { participantId, problemId, code, language } = body;

    if (!participantId || !problemId || code === undefined) {
      return NextResponse.json(
        { error: 'Participant ID, Problem ID, and code are required' },
        { status: 400 }
      );
    }

    // Upsert the auto-save record
    const autoSave = await db.autoSave.upsert({
      where: {
        participantId_problemId: {
          participantId,
          problemId,
        },
      },
      create: {
        participantId,
        problemId,
        code,
        language: language || 'PYTHON',
      },
      update: {
        code,
        language: language || undefined,
        savedAt: new Date(),
      },
    });

    // Update participant's last active time
    await db.participant.update({
      where: { id: participantId },
      data: { lastActiveAt: new Date() },
    });

    return NextResponse.json({
      success: true,
      savedAt: autoSave.savedAt,
    });
  } catch (error) {
    console.error('Error auto-saving code:', error);
    return NextResponse.json(
      { error: 'Failed to save code' },
      { status: 500 }
    );
  }
}
