/**
 * Scoring Engine for Blind Coding Contest Platform
 * 
 * Total Score: 100 Points
 * - Automatic Evaluation: 60 Points (weighted test cases)
 * - Manual Evaluation: 40 Points (optional, after contest)
 * 
 * Penalties:
 * - Compilation Error: -10
 * - Runtime Error: -5
 * - Timeout/Infinite Loop: -10
 */

import { SCORE_PENALTIES } from '@/constants';

export interface ScoreBreakdown {
  autoScore: number;        // Max 60
  manualLogicScore: number; // Max 20
  manualStructureScore: number; // Max 10
  manualEdgeCaseScore: number;  // Max 10
  penalties: PenaltyType[];
  totalPenalty: number;
  finalScore: number;
}

export type PenaltyType = 'COMPILATION_ERROR' | 'RUNTIME_ERROR' | 'TIMEOUT';

const PENALTY_VALUES: Record<PenaltyType, number> = {
  COMPILATION_ERROR: 10,
  RUNTIME_ERROR: 5,
  TIMEOUT: 10,
};

const MAX_AUTO_SCORE = 60;
const MAX_MANUAL_LOGIC_SCORE = 20;
const MAX_MANUAL_STRUCTURE_SCORE = 10;
const MAX_MANUAL_EDGE_CASE_SCORE = 10;

/**
 * Calculate automatic score based on test cases passed
 */
export function calculateAutoScore(
  testResults: Array<{ weight: number; passed: boolean; partialScore?: number }>,
  totalTestWeight: number
): number {
  if (totalTestWeight === 0) return 0;

  let earnedWeight = 0;
  for (const result of testResults) {
    if (result.passed) {
      earnedWeight += result.weight;
    } else if (result.partialScore) {
      earnedWeight += result.partialScore;
    }
  }

  // Scale to 60 points max
  const rawScore = (earnedWeight / totalTestWeight) * MAX_AUTO_SCORE;
  return Math.round(rawScore * 100) / 100; // Round to 2 decimal places
}

/**
 * Calculate total penalty from penalty types
 */
export function calculatePenalty(penalties: PenaltyType[]): number {
  const uniquePenalties = [...new Set(penalties)]; // Remove duplicates
  return uniquePenalties.reduce((total, penalty) => total + PENALTY_VALUES[penalty], 0);
}

/**
 * Calculate final score with all components
 */
export function calculateFinalScore(breakdown: Partial<ScoreBreakdown>): number {
  const autoScore = Math.min(breakdown.autoScore || 0, MAX_AUTO_SCORE);
  const manualLogic = Math.min(breakdown.manualLogicScore || 0, MAX_MANUAL_LOGIC_SCORE);
  const manualStructure = Math.min(breakdown.manualStructureScore || 0, MAX_MANUAL_STRUCTURE_SCORE);
  const manualEdgeCase = Math.min(breakdown.manualEdgeCaseScore || 0, MAX_MANUAL_EDGE_CASE_SCORE);
  const totalPenalty = breakdown.totalPenalty || 0;

  const total = autoScore + manualLogic + manualStructure + manualEdgeCase - totalPenalty;
  return Math.max(0, Math.round(total * 100) / 100); // Minimum 0
}

/**
 * Get complete score breakdown for a submission
 */
export function getScoreBreakdown(
  autoScore: number,
  penalties: PenaltyType[],
  manualScores?: {
    logic?: number;
    structure?: number;
    edgeCase?: number;
  }
): ScoreBreakdown {
  const totalPenalty = calculatePenalty(penalties);
  
  const breakdown: ScoreBreakdown = {
    autoScore: Math.min(autoScore, MAX_AUTO_SCORE),
    manualLogicScore: manualScores?.logic || 0,
    manualStructureScore: manualScores?.structure || 0,
    manualEdgeCaseScore: manualScores?.edgeCase || 0,
    penalties,
    totalPenalty,
    finalScore: 0,
  };

  breakdown.finalScore = calculateFinalScore(breakdown);
  return breakdown;
}

/**
 * Compare two participants for ranking
 * Priority: Total Score > Tests Passed > Earliest Best Submission Time
 */
export function compareParticipants(
  a: { score: number; testsPassed: number; bestSubmissionTime: Date | null },
  b: { score: number; testsPassed: number; bestSubmissionTime: Date | null }
): number {
  // Higher score first
  if (a.score !== b.score) {
    return b.score - a.score;
  }

  // More tests passed first
  if (a.testsPassed !== b.testsPassed) {
    return b.testsPassed - a.testsPassed;
  }

  // Earlier submission time first
  if (a.bestSubmissionTime && b.bestSubmissionTime) {
    return a.bestSubmissionTime.getTime() - b.bestSubmissionTime.getTime();
  }

  // If one has no submission, the one with submission ranks higher
  if (a.bestSubmissionTime && !b.bestSubmissionTime) return -1;
  if (!a.bestSubmissionTime && b.bestSubmissionTime) return 1;

  return 0;
}

/**
 * Rank participants and assign ranks
 */
export function rankParticipants<T extends { score: number; testsPassed: number; bestSubmissionTime: Date | null }>(
  participants: T[]
): Array<T & { rank: number }> {
  const sorted = [...participants].sort(compareParticipants);
  
  return sorted.map((participant, index) => ({
    ...participant,
    rank: index + 1,
  }));
}

/**
 * Select best submission for a participant
 * Criteria: Highest score, if tie then most tests passed, if tie then earliest time
 */
export function selectBestSubmission<T extends { 
  finalScore: number; 
  testsPassed: number; 
  createdAt: Date;
}>(submissions: T[]): T | null {
  if (submissions.length === 0) return null;

  return submissions.reduce((best, current) => {
    // Higher score wins
    if (current.finalScore > best.finalScore) return current;
    if (current.finalScore < best.finalScore) return best;

    // Tie: more tests passed wins
    if (current.testsPassed > best.testsPassed) return current;
    if (current.testsPassed < best.testsPassed) return best;

    // Tie: earlier submission wins
    if (current.createdAt < best.createdAt) return current;
    
    return best;
  });
}
