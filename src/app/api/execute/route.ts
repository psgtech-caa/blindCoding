import { NextRequest, NextResponse } from 'next/server';
import { executeCode } from '@/lib/puter';
import { validateLanguage } from '@/lib/validators';

// POST /api/execute - Execute code without test cases (for testing)
export async function POST(request: NextRequest) {
  try {
    const { code, language, input } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    const languageValidation = validateLanguage(language);
    if (!languageValidation.valid) {
      return NextResponse.json(
        { error: languageValidation.error },
        { status: 400 }
      );
    }

    // Execute code using Puter.js
    const result = await executeCode(
      code,
      language.toUpperCase() as 'C' | 'CPP' | 'JAVA' | 'PYTHON',
      input || ''
    );

    return NextResponse.json({
      compiled: result.compiled,
      runtimeError: result.runtimeError,
      timeout: result.timeout,
      output: result.output,
      errorMessage: result.errorMessage,
      executionTime: result.executionTime,
      memoryUsed: result.memoryUsed,
    });
  } catch (error) {
    console.error('Execution error:', error);
    return NextResponse.json({ error: 'Execution failed' }, { status: 500 });
  }
}