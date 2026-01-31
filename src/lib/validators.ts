/**
 * Validation utilities for Blind Coding Contest Platform
 */

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

/**
 * Validate roll number format
 * Default pattern: 2 digits + 3 uppercase letters + 3 digits (e.g., 23MCA045)
 */
export function validateRollNumber(
  rollNumber: string,
  pattern: string = '^[0-9]{2}[A-Z]{3}[0-9]{3}$'
): ValidationResult {
  if (!rollNumber || rollNumber.trim().length === 0) {
    return { valid: false, error: 'Roll number is required' };
  }

  const cleanRollNumber = rollNumber.trim().toUpperCase();
  const regex = new RegExp(pattern);

  if (!regex.test(cleanRollNumber)) {
    return {
      valid: false,
      error: `Invalid roll number format. Expected format: ${getPatternDescription(pattern)}`,
    };
  }

  return { valid: true };
}

/**
 * Get human-readable description of roll number pattern
 */
function getPatternDescription(pattern: string): string {
  // Common patterns
  const descriptions: Record<string, string> = {
    '^[0-9]{2}[A-Z]{3}[0-9]{3}$': '2 digits + 3 letters + 3 digits (e.g., 23MCA045)',
    '^[A-Z]{2}[0-9]{6}$': '2 letters + 6 digits (e.g., CS123456)',
    '^[0-9]+$': 'Numbers only',
  };

  return descriptions[pattern] || 'Check with admin for correct format';
}

/**
 * Validate submission data
 */
export function validateSubmission(
  rollNumber: string,
  code: string,
  contestId: string,
  problemId?: string
): ValidationResult {
  if (!rollNumber) {
    return { valid: false, error: 'Roll number is required' };
  }

  if (!code || code.trim().length === 0) {
    return { valid: false, error: 'Code cannot be empty' };
  }

  if (!contestId) {
    return { valid: false, error: 'Contest ID is required' };
  }

  // Code length check (prevent extremely large submissions)
  const MAX_CODE_LENGTH = 50000; // 50KB
  if (code.length > MAX_CODE_LENGTH) {
    return { valid: false, error: 'Code exceeds maximum allowed length' };
  }

  return { valid: true };
}

/**
 * Check if contest is currently active
 */
export function validateContestTiming(
  startTime: Date,
  endTime: Date
): { status: 'before' | 'during' | 'after'; canSubmit: boolean; message: string } {
  const now = new Date();

  if (now < startTime) {
    return {
      status: 'before',
      canSubmit: false,
      message: 'Contest has not started yet',
    };
  }

  if (now > endTime) {
    return {
      status: 'after',
      canSubmit: false,
      message: 'Contest has ended',
    };
  }

  return {
    status: 'during',
    canSubmit: true,
    message: 'Contest is in progress',
  };
}

/**
 * Validate contest creation data
 */
export function validateContestData(data: {
  name: string;
  startTime: Date | string;
  endTime: Date | string;
  blindMode: string;
}): ValidationResult {
  const { name, startTime, endTime, blindMode } = data;

  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Contest name is required' };
  }

  if (name.length > 100) {
    return { valid: false, error: 'Contest name is too long (max 100 characters)' };
  }

  const start = new Date(startTime);
  const end = new Date(endTime);

  if (isNaN(start.getTime())) {
    return { valid: false, error: 'Invalid start time' };
  }

  if (isNaN(end.getTime())) {
    return { valid: false, error: 'Invalid end time' };
  }

  if (end <= start) {
    return { valid: false, error: 'End time must be after start time' };
  }

  const validBlindModes = ['FOG_OF_CODE', 'ECHO', 'VANISHING_CODE'];
  if (!validBlindModes.includes(blindMode)) {
    return { valid: false, error: 'Invalid blind mode' };
  }

  return { valid: true };
}

/**
 * Validate test case data
 */
export function validateTestCase(data: {
  input: string;
  expectedOutput: string;
  weight: number;
}): ValidationResult {
  const { input, expectedOutput, weight } = data;

  if (expectedOutput === undefined || expectedOutput === null) {
    return { valid: false, error: 'Expected output is required' };
  }

  if (typeof weight !== 'number' || weight < 0 || weight > 100) {
    return { valid: false, error: 'Weight must be a number between 0 and 100' };
  }

  return { valid: true };
}

/**
 * Validate language selection
 */
export function validateLanguage(language: string): ValidationResult {
  const validLanguages = ['C', 'CPP', 'JAVA', 'PYTHON'];
  
  if (!language) {
    return { valid: false, error: 'Language is required' };
  }

  if (!validLanguages.includes(language.toUpperCase())) {
    return { valid: false, error: `Invalid language. Supported: ${validLanguages.join(', ')}` };
  }

  return { valid: true };
}

/**
 * Sanitize user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

/**
 * Check if participant can join contest
 */
export async function canParticipantJoin(
  rollNumber: string,
  contestId: string,
  existingParticipants: Array<{ rollNumber: string; contestId: string }>
): Promise<ValidationResult> {
  // Check if already registered
  const alreadyRegistered = existingParticipants.some(
    (p) => p.rollNumber === rollNumber && p.contestId === contestId
  );

  if (alreadyRegistered) {
    return { valid: false, error: 'You are already registered for this contest' };
  }

  return { valid: true };
}
