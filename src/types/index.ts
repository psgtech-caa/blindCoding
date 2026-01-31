/**
 * Type Definitions for Blind Coding Contest Platform
 */

// ============ Enums ============

export type BlindMode = 'FOG_OF_CODE' | 'ECHO' | 'VANISHING_CODE';
export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type TestDifficulty = 'EASY' | 'MEDIUM' | 'EDGE';
export type Language = 'C' | 'CPP' | 'JAVA' | 'PYTHON';
export type ContestStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED';
export type PenaltyType = 'COMPILATION_ERROR' | 'RUNTIME_ERROR' | 'TIMEOUT';

// ============ Contest Types ============

export interface Contest {
  id: string;
  name: string;
  description?: string;
  startTime: string;
  endTime: string;
  blindMode: BlindMode;
  rollNumberPattern: string;
  showLeaderboard: boolean;
  leaderboardUnlocked: boolean;
  isActive: boolean;
  fogVisibleLines: number;
  vanishTimeSeconds: number;
  problems?: Problem[];
  participants?: Participant[];
  createdAt?: string;
  updatedAt?: string;
}

export interface ContestWithStatus extends Contest {
  status: ContestStatus;
  remainingTime?: number; // in seconds
}

// ============ Problem Types ============

export interface Problem {
  id: string;
  contestId: string;
  title: string;
  statement: string;
  difficulty: Difficulty;
  order: number;
  testCases?: TestCase[];
  createdAt?: string;
  updatedAt?: string;
}

// ============ TestCase Types ============

export interface TestCase {
  id: string;
  problemId: string;
  input: string;
  expectedOutput: string;
  weight: number;
  difficulty: TestDifficulty;
  isHidden: boolean;
  timeLimit: number; // in milliseconds
  memoryLimit: number; // in MB
}

// ============ Participant Types ============

export interface Participant {
  id: string;
  rollNumber: string;
  contestId: string;
  joinedAt: string;
  lastActiveAt: string;
  bestScore: number;
  bestTestsPassed: number;
  bestSubmissionTime?: string;
  manualLogicScore?: number;
  manualStructureScore?: number;
  manualEdgeCaseScore?: number;
  submissions?: Submission[];
}

// ============ Submission Types ============

export interface Submission {
  id: string;
  participantId: string;
  problemId: string;
  code: string;
  language: Language;
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  testsPassed: number;
  totalTests: number;
  autoScore: number;
  penalties: PenaltyType[];
  totalPenalty: number;
  finalScore: number;
  executionTime?: number;
  memoryUsed?: number;
  output?: string;
  errorMessage?: string;
  createdAt: string;
  isBest: boolean;
}

export interface SubmissionResult {
  roll_number: string;
  compiled: boolean;
  runtime_error: boolean;
  tests_passed: number;
  total_tests: number;
  score: number;
  penalties: PenaltyType[];
  best_submission_time: string;
}

// ============ Leaderboard Types ============

export interface LeaderboardEntry {
  rank: number;
  rollNumber: string;
  testsPassed: number;
  totalScore: number;
  autoScore?: number;
  manualScore?: number;
  penalty: number;
  bestSubmissionTime?: string;
  participantId?: string;
  submissionId?: string;
}

// ============ Execution Types ============

export interface ExecutionResult {
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  output: string;
  errorMessage?: string;
  executionTime: number;
  memoryUsed: number;
}

export interface TestCaseResult {
  testCaseId: string;
  passed: boolean;
  expectedOutput: string;
  actualOutput: string;
  executionTime: number;
  points: number;
}

// ============ Scoring Types ============

export interface ScoreBreakdown {
  autoScore: number;
  manualLogicScore: number;
  manualStructureScore: number;
  manualEdgeCaseScore: number;
  penalties: PenaltyType[];
  totalPenalty: number;
  finalScore: number;
}

// ============ Form Types ============

export interface ContestFormData {
  name: string;
  description?: string;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  blindMode: BlindMode;
  rollNumberPattern: string;
  fogVisibleLines?: number;
  vanishTimeSeconds?: number;
}

export interface ProblemFormData {
  title: string;
  statement: string;
  difficulty: Difficulty;
  testCases: TestCaseFormData[];
}

export interface TestCaseFormData {
  input: string;
  expectedOutput: string;
  weight: number;
  difficulty: TestDifficulty;
  isHidden: boolean;
  timeLimit?: number;
  memoryLimit?: number;
}

// ============ API Response Types ============

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

// ============ Editor Types ============

export interface EditorState {
  code: string;
  language: Language;
  readOnly: boolean;
  blindMode: BlindMode;
}

export interface AutoSaveData {
  participantId: string;
  problemId: string;
  code: string;
  language: Language;
  savedAt: string;
}

// ============ Timer Types ============

export interface TimerState {
  startTime: Date;
  endTime: Date;
  remainingSeconds: number;
  isRunning: boolean;
  hasEnded: boolean;
}