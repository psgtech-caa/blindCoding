/**
 * Constants for Blind Coding Contest Platform
 */

// ============ Contest Status ============

export const CONTEST_STATUS = {
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
} as const;

// ============ Blind Modes ============

export const BLIND_MODES = {
  FOG_OF_CODE: 'FOG_OF_CODE',
  ECHO: 'ECHO',
  VANISHING_CODE: 'VANISHING_CODE',
} as const;

export const BLIND_MODE_LABELS = {
  FOG_OF_CODE: 'Fog of Code',
  ECHO: 'Echo Mode',
  VANISHING_CODE: 'Vanishing Code',
} as const;

export const BLIND_MODE_DESCRIPTIONS = {
  FOG_OF_CODE: 'Only current function or last N lines visible. Remaining code is masked.',
  ECHO: 'No compiler or runtime error messages. Only output and test case status shown.',
  VANISHING_CODE: 'Code lines disappear after a fixed time. No scrolling back.',
} as const;

// ============ Languages ============

export const LANGUAGES = {
  C: 'C',
  CPP: 'CPP',
  JAVA: 'JAVA',
  PYTHON: 'PYTHON',
} as const;

export const LANGUAGE_LABELS = {
  C: 'C',
  CPP: 'C++',
  JAVA: 'Java',
  PYTHON: 'Python',
} as const;

export const LANGUAGE_EXTENSIONS = {
  C: '.c',
  CPP: '.cpp',
  JAVA: '.java',
  PYTHON: '.py',
} as const;

export const LANGUAGE_MONACO_IDS = {
  C: 'c',
  CPP: 'cpp',
  JAVA: 'java',
  PYTHON: 'python',
} as const;

// ============ Default Code Templates ============

export const DEFAULT_CODE_TEMPLATES = {
  C: `#include <stdio.h>

int main() {
    // Your code here
    
    return 0;
}`,
  CPP: `#include <iostream>
using namespace std;

int main() {
    // Your code here
    
    return 0;
}`,
  JAVA: `public class Main {
    public static void main(String[] args) {
        // Your code here
        
    }
}`,
  PYTHON: `# Your code here

def main():
    pass

if __name__ == "__main__":
    main()`,
} as const;

// ============ Scoring ============

export const MAX_AUTO_SCORE = 60;
export const MAX_MANUAL_LOGIC_SCORE = 20;
export const MAX_MANUAL_STRUCTURE_SCORE = 10;
export const MAX_MANUAL_EDGE_CASE_SCORE = 10;
export const MAX_TOTAL_SCORE = 100;

export const SCORE_PENALTIES = {
  COMPILATION_ERROR: 10,
  RUNTIME_ERROR: 5,
  TIMEOUT: 10,
} as const;

// ============ Execution Limits ============

export const DEFAULT_TIME_LIMIT = 5000; // milliseconds
export const DEFAULT_MEMORY_LIMIT = 256; // MB
export const MAX_CODE_LENGTH = 50000; // characters
export const MAX_OUTPUT_LENGTH = 10000; // characters

// ============ Auto-Save ============

export const AUTO_SAVE_INTERVAL = 30000; // 30 seconds
export const AUTO_SAVE_DEBOUNCE = 2000; // 2 seconds after last keystroke

// ============ Timer ============

export const TIMER_UPDATE_INTERVAL = 1000; // 1 second
export const TIMER_WARNING_THRESHOLD = 300; // 5 minutes warning
export const TIMER_CRITICAL_THRESHOLD = 60; // 1 minute critical

// ============ Leaderboard ============

export const LEADERBOARD_REFRESH_INTERVAL = 30000; // 30 seconds
export const LEADERBOARD_PAGE_SIZE = 50;

// ============ Roll Number Patterns ============

export const ROLL_NUMBER_PATTERNS = {
  DEFAULT: '^[0-9]{2}[A-Z]{3}[0-9]{3}$', // 23MCA045
  NUMERIC: '^[0-9]+$',
  ALPHANUMERIC: '^[A-Z0-9]+$',
  CUSTOM: '', // Admin defined
} as const;

export const ROLL_NUMBER_PATTERN_LABELS = {
  DEFAULT: '2 digits + 3 letters + 3 digits (e.g., 23MCA045)',
  NUMERIC: 'Numbers only',
  ALPHANUMERIC: 'Letters and numbers',
  CUSTOM: 'Custom pattern',
} as const;

// ============ Difficulty ============

export const DIFFICULTY = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  HARD: 'HARD',
} as const;

export const DIFFICULTY_LABELS = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
} as const;

export const DIFFICULTY_COLORS = {
  EASY: 'text-green-600 bg-green-100',
  MEDIUM: 'text-yellow-600 bg-yellow-100',
  HARD: 'text-red-600 bg-red-100',
} as const;

// ============ Test Difficulty ============

export const TEST_DIFFICULTY = {
  EASY: 'EASY',
  MEDIUM: 'MEDIUM',
  EDGE: 'EDGE',
} as const;

export const TEST_DIFFICULTY_LABELS = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  EDGE: 'Edge Case',
} as const;

// ============ Default Blind Mode Settings ============

export const DEFAULT_FOG_VISIBLE_LINES = 5;
export const DEFAULT_VANISH_TIME_SECONDS = 30;

// ============ UI Messages ============

export const MESSAGES = {
  CONTEST_NOT_STARTED: 'Contest has not started yet',
  CONTEST_ENDED: 'Contest has ended',
  CONTEST_IN_PROGRESS: 'Contest is in progress',
  SUBMISSION_SUCCESS: 'Code submitted successfully',
  SUBMISSION_FAILED: 'Failed to submit code',
  ALREADY_REGISTERED: 'You are already registered for this contest',
  INVALID_ROLL_NUMBER: 'Invalid roll number format',
  CODE_SAVED: 'Code auto-saved',
  CONNECTION_LOST: 'Connection lost. Reconnecting...',
  CONNECTION_RESTORED: 'Connection restored',
} as const;