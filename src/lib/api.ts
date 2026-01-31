/**
 * API Client for Blind Coding Contest Platform
 */

const API_BASE = '/api';

// Generic fetch wrapper with error handling
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ error: 'Request failed' }));
    throw new Error(error.error || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// ============ Contest APIs ============

export interface Contest {
  id: string;
  name: string;
  description?: string;
  startTime: string;
  endTime: string;
  blindMode: 'FOG_OF_CODE' | 'ECHO' | 'VANISHING_CODE';
  rollNumberPattern: string;
  showLeaderboard: boolean;
  leaderboardUnlocked: boolean;
  fogVisibleLines?: number;
  vanishTimeSeconds?: number;
  problems?: Problem[];
}

export interface Problem {
  id: string;
  contestId: string;
  title: string;
  statement: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  order: number;
  testCases?: TestCase[];
}

export interface TestCase {
  id: string;
  problemId: string;
  input: string;
  expectedOutput: string;
  weight: number;
  difficulty: 'EASY' | 'MEDIUM' | 'EDGE';
  isHidden: boolean;
}

export async function fetchContests(): Promise<Contest[]> {
  return fetchApi<Contest[]>('/contests');
}

export async function fetchContestData(contestId: string): Promise<Contest> {
  return fetchApi<Contest>(`/contests/${contestId}`);
}

export async function createContest(data: Omit<Contest, 'id'>): Promise<Contest> {
  return fetchApi<Contest>('/contests', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateContest(
  contestId: string,
  data: Partial<Contest>
): Promise<Contest> {
  return fetchApi<Contest>(`/contests/${contestId}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteContest(contestId: string): Promise<void> {
  await fetchApi(`/contests/${contestId}`, { method: 'DELETE' });
}

// ============ Participant APIs ============

export interface Participant {
  id: string;
  rollNumber: string;
  contestId: string;
  joinedAt: string;
  bestScore: number;
  bestTestsPassed: number;
  bestSubmissionTime?: string;
}

export async function joinContest(
  contestId: string,
  rollNumber: string
): Promise<Participant> {
  return fetchApi<Participant>('/participants', {
    method: 'POST',
    body: JSON.stringify({ contestId, rollNumber }),
  });
}

export async function getParticipant(
  contestId: string,
  rollNumber: string
): Promise<Participant | null> {
  try {
    return await fetchApi<Participant>(
      `/participants?contestId=${contestId}&rollNumber=${rollNumber}`
    );
  } catch {
    return null;
  }
}

// ============ Submission APIs ============

export interface Submission {
  id: string;
  participantId: string;
  problemId: string;
  code: string;
  language: 'C' | 'CPP' | 'JAVA' | 'PYTHON';
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  testsPassed: number;
  totalTests: number;
  autoScore: number;
  penalties: string[];
  totalPenalty: number;
  finalScore: number;
  createdAt: string;
  isBest: boolean;
}

export interface SubmitCodeRequest {
  rollNumber: string;
  contestId: string;
  problemId: string;
  code: string;
  language: 'C' | 'CPP' | 'JAVA' | 'PYTHON';
}

export interface SubmitCodeResponse {
  submission: Submission;
  result: {
    compiled: boolean;
    runtimeError: boolean;
    testsPassed: number;
    totalTests: number;
    score: number;
    penalties: string[];
    bestSubmissionTime: string;
  };
}

export async function submitCode(data: SubmitCodeRequest): Promise<SubmitCodeResponse> {
  return fetchApi<SubmitCodeResponse>('/submissions', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getSubmissions(participantId: string): Promise<Submission[]> {
  return fetchApi<Submission[]>(`/submissions?participantId=${participantId}`);
}

// ============ Execution APIs ============

export interface ExecuteCodeRequest {
  code: string;
  language: 'C' | 'CPP' | 'JAVA' | 'PYTHON';
  input?: string;
}

export interface ExecuteCodeResponse {
  compiled: boolean;
  runtimeError: boolean;
  timeout: boolean;
  output: string;
  errorMessage?: string;
  executionTime: number;
}

export async function executeCode(data: ExecuteCodeRequest): Promise<ExecuteCodeResponse> {
  return fetchApi<ExecuteCodeResponse>('/execute', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

// ============ Leaderboard APIs ============

export interface LeaderboardEntry {
  rank: number;
  rollNumber: string;
  testsPassed: number;
  totalScore: number;
  bestSubmissionTime?: string;
}

export async function getLeaderboard(contestId: string): Promise<LeaderboardEntry[]> {
  return fetchApi<LeaderboardEntry[]>(`/leaderboard?contestId=${contestId}`);
}

// ============ Auto-Save APIs ============

export interface AutoSaveRequest {
  participantId: string;
  problemId: string;
  code: string;
  language: 'C' | 'CPP' | 'JAVA' | 'PYTHON';
}

export async function autoSaveCode(data: AutoSaveRequest): Promise<void> {
  await fetchApi('/autosave', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function getAutoSavedCode(
  participantId: string,
  problemId: string
): Promise<{ code: string; language: string } | null> {
  try {
    return await fetchApi(
      `/autosave?participantId=${participantId}&problemId=${problemId}`
    );
  } catch {
    return null;
  }
}

// ============ Admin APIs ============

export async function getContestParticipants(contestId: string): Promise<Participant[]> {
  return fetchApi<Participant[]>(`/admin/contests/${contestId}/participants`);
}

export async function updateManualScores(
  participantId: string,
  scores: {
    manualLogicScore?: number;
    manualStructureScore?: number;
    manualEdgeCaseScore?: number;
  }
): Promise<void> {
  await fetchApi(`/admin/participants/${participantId}/scores`, {
    method: 'PUT',
    body: JSON.stringify(scores),
  });
}

export async function unlockLeaderboard(contestId: string): Promise<void> {
  await fetchApi(`/admin/contests/${contestId}/leaderboard`, {
    method: 'POST',
    body: JSON.stringify({ unlock: true }),
  });
}

export async function exportResults(contestId: string): Promise<Blob> {
  const response = await fetch(`${API_BASE}/admin/contests/${contestId}/export`);
  return response.blob();
}
