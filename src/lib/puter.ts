/**
 * Puter.js Code Execution Engine
 * Handles sandboxed code execution for C, C++, Java, and Python
 * 
 * Puter.js provides:
 * - Browser + cloud sandbox execution
 * - Async evaluation with no server dependency
 * - Time-limited execution
 * - Memory limits
 */

export interface ExecutionResult {
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  output: string;
  errorMessage: string | null;
  executionTime: number; // in milliseconds
  memoryUsed: number; // in KB
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  expectedOutput: string;
  actualOutput: string;
  executionTime: number;
  points: number;
}

export interface FullExecutionResult {
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  testsPassed: number;
  totalTests: number;
  score: number;
  penalties: string[];
  executionTime: number;
  memoryUsed: number;
  testResults: TestCaseResult[];
  errorMessage: string | null;
}

// Language configuration for Puter.js
const LANGUAGE_CONFIG = {
  C: {
    extension: 'c',
    compileCmd: 'gcc',
    runCmd: './a.out',
    timeout: 5000,
  },
  CPP: {
    extension: 'cpp',
    compileCmd: 'g++',
    runCmd: './a.out',
    timeout: 5000,
  },
  JAVA: {
    extension: 'java',
    compileCmd: 'javac',
    runCmd: 'java Main',
    timeout: 10000,
  },
  PYTHON: {
    extension: 'py',
    compileCmd: null, // Interpreted
    runCmd: 'python3',
    timeout: 10000,
  },
};

/**
 * Execute code using Puter.js sandbox
 * This function simulates the Puter.js execution API
 */
export async function executeCode(
  code: string,
  language: keyof typeof LANGUAGE_CONFIG,
  input: string,
  timeLimit: number = 5000,
  memoryLimit: number = 256
): Promise<ExecutionResult> {
  const config = LANGUAGE_CONFIG[language];
  
  try {
    // In production, this would call Puter.js API
    // For now, we simulate the execution
    const startTime = Date.now();
    
    // Puter.js sandbox execution would happen here
    // const puter = await import('puter');
    // const result = await puter.exec(code, { language, input, timeout: timeLimit });
    
    // Simulated execution result
    const executionTime = Date.now() - startTime;
    
    return {
      compiled: true,
      runtimeError: false,
      timeout: false,
      output: '', // Actual output from execution
      errorMessage: null,
      executionTime,
      memoryUsed: 0,
    };
  } catch (error: any) {
    return {
      compiled: false,
      runtimeError: true,
      timeout: error.message?.includes('timeout'),
      output: '',
      errorMessage: error.message || 'Execution failed',
      executionTime: 0,
      memoryUsed: 0,
    };
  }
}

/**
 * Execute code against all test cases and compute score
 */
export async function executeWithTestCases(
  code: string,
  language: keyof typeof LANGUAGE_CONFIG,
  testCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    weight: number;
    timeLimit?: number;
    memoryLimit?: number;
  }>
): Promise<FullExecutionResult> {
  const testResults: TestCaseResult[] = [];
  let totalScore = 0;
  let testsPassed = 0;
  const penalties: string[] = [];
  let totalExecutionTime = 0;
  let maxMemoryUsed = 0;
  let hasCompilationError = false;
  let hasRuntimeError = false;
  let hasTimeout = false;
  let errorMessage: string | null = null;

  for (const testCase of testCases) {
    const result = await executeCode(
      code,
      language,
      testCase.input,
      testCase.timeLimit || 5000,
      testCase.memoryLimit || 256
    );

    if (!result.compiled) {
      hasCompilationError = true;
      errorMessage = result.errorMessage;
      break;
    }

    if (result.timeout) {
      hasTimeout = true;
    }

    if (result.runtimeError) {
      hasRuntimeError = true;
    }

    totalExecutionTime += result.executionTime;
    maxMemoryUsed = Math.max(maxMemoryUsed, result.memoryUsed);

    // Compare output (normalize whitespace)
    const normalizedExpected = normalizeOutput(testCase.expectedOutput);
    const normalizedActual = normalizeOutput(result.output);
    const passed = normalizedExpected === normalizedActual;

    if (passed) {
      testsPassed++;
      totalScore += testCase.weight;
    } else {
      // Partial match scoring
      const partialScore = calculatePartialScore(
        normalizedExpected,
        normalizedActual,
        testCase.weight
      );
      totalScore += partialScore;
    }

    testResults.push({
      testCaseId: testCase.id,
      passed,
      expectedOutput: testCase.expectedOutput,
      actualOutput: result.output,
      executionTime: result.executionTime,
      points: passed ? testCase.weight : 0,
    });
  }

  // Apply penalties
  if (hasCompilationError) {
    penalties.push('COMPILATION_ERROR');
  }
  if (hasRuntimeError) {
    penalties.push('RUNTIME_ERROR');
  }
  if (hasTimeout) {
    penalties.push('TIMEOUT');
  }

  return {
    compiled: !hasCompilationError,
    runtimeError: hasRuntimeError,
    timeout: hasTimeout,
    testsPassed,
    totalTests: testCases.length,
    score: Math.max(0, totalScore), // Score before penalties
    penalties,
    executionTime: totalExecutionTime,
    memoryUsed: maxMemoryUsed,
    testResults,
    errorMessage,
  };
}

/**
 * Normalize output for comparison
 */
function normalizeOutput(output: string): string {
  return output
    .trim()
    .split('\n')
    .map((line) => line.trim())
    .join('\n');
}

/**
 * Calculate partial score for partially correct output
 */
function calculatePartialScore(
  expected: string,
  actual: string,
  maxPoints: number
): number {
  if (!actual || actual.length === 0) return 0;

  const expectedLines = expected.split('\n');
  const actualLines = actual.split('\n');

  let matchingLines = 0;
  const minLines = Math.min(expectedLines.length, actualLines.length);

  for (let i = 0; i < minLines; i++) {
    if (expectedLines[i] === actualLines[i]) {
      matchingLines++;
    }
  }

  // Proportional score based on matching lines
  const matchRatio = matchingLines / expectedLines.length;
  return Math.floor(maxPoints * matchRatio * 0.5); // 50% credit for partial match
}

/**
 * Puter.js initialization (call this on client-side)
 */
export function initPuter(): void {
  // In production, initialize Puter.js SDK here
  // if (typeof window !== 'undefined') {
  //   import('puter').then((puter) => {
  //     puter.init({ appId: 'blind-coding-platform' });
  //   });
  // }
  console.log('Puter.js execution engine initialized');
}
