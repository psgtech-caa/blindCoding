import { useEffect, useState, useCallback } from 'react';
import { fetchContestData, submitCode, joinContest, getParticipant } from '@/lib/api';
import type { Contest, Participant, Submission, Language } from '@/types';

interface UseContestOptions {
  contestId: string;
  rollNumber?: string;
}

interface UseContestReturn {
  contest: Contest | null;
  participant: Participant | null;
  loading: boolean;
  error: string | null;
  status: 'before' | 'during' | 'after' | null;
  remainingTime: number;
  isReadOnly: boolean;
  join: (rollNumber: string) => Promise<boolean>;
  submit: (code: string, language: Language, problemId: string) => Promise<Submission | null>;
  refresh: () => Promise<void>;
}

export function useContest({ contestId, rollNumber }: UseContestOptions): UseContestReturn {
  const [contest, setContest] = useState<Contest | null>(null);
  const [participant, setParticipant] = useState<Participant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<'before' | 'during' | 'after' | null>(null);
  const [remainingTime, setRemainingTime] = useState(0);

  // Calculate contest status
  const calculateStatus = useCallback((contestData: Contest) => {
    const now = new Date();
    const startTime = new Date(contestData.startTime);
    const endTime = new Date(contestData.endTime);

    if (now < startTime) {
      setStatus('before');
      setRemainingTime(Math.floor((startTime.getTime() - now.getTime()) / 1000));
    } else if (now > endTime) {
      setStatus('after');
      setRemainingTime(0);
    } else {
      setStatus('during');
      setRemainingTime(Math.floor((endTime.getTime() - now.getTime()) / 1000));
    }
  }, []);

  // Load contest data
  const loadContestData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await fetchContestData(contestId);
      setContest(data);
      calculateStatus(data);

      // If roll number provided, get participant data
      if (rollNumber) {
        const participantData = await getParticipant(contestId, rollNumber);
        setParticipant(participantData);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load contest');
    } finally {
      setLoading(false);
    }
  }, [contestId, rollNumber, calculateStatus]);

  // Update remaining time every second
  useEffect(() => {
    if (status !== 'during') return;

    const interval = setInterval(() => {
      setRemainingTime((prev) => {
        if (prev <= 1) {
          setStatus('after');
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [status]);

  // Initial load
  useEffect(() => {
    loadContestData();
  }, [loadContestData]);

  // Join contest
  const join = useCallback(async (rollNum: string): Promise<boolean> => {
    try {
      const participantData = await joinContest(contestId, rollNum);
      setParticipant(participantData);
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to join contest');
      return false;
    }
  }, [contestId]);

  // Submit code
  const submit = useCallback(async (
    code: string,
    language: Language,
    problemId: string
  ): Promise<Submission | null> => {
    if (!participant || !rollNumber) {
      setError('Not registered for contest');
      return null;
    }

    if (status !== 'during') {
      setError('Submissions are not allowed at this time');
      return null;
    }

    try {
      const response = await submitCode({
        rollNumber,
        contestId,
        problemId,
        code,
        language,
      });

      // Update participant with new best scores if applicable
      await loadContestData();

      return response.submission;
    } catch (err: any) {
      setError(err.message || 'Failed to submit code');
      return null;
    }
  }, [participant, rollNumber, status, contestId, loadContestData]);

  return {
    contest,
    participant,
    loading,
    error,
    status,
    remainingTime,
    isReadOnly: status !== 'during',
    join,
    submit,
    refresh: loadContestData,
  };
}

export default useContest;