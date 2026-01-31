import { useEffect, useRef, useCallback, useState } from 'react';
import { autoSaveCode, getAutoSavedCode } from '@/lib/api';
import { AUTO_SAVE_DEBOUNCE, AUTO_SAVE_INTERVAL } from '@/constants';
import type { Language } from '@/types';

interface UseAutoSaveOptions {
  participantId: string;
  problemId: string;
  enabled?: boolean;
  debounceMs?: number;
  intervalMs?: number;
}

interface UseAutoSaveReturn {
  lastSaved: Date | null;
  isSaving: boolean;
  error: string | null;
  savedCode: string | null;
  savedLanguage: Language | null;
  save: (code: string, language: Language) => Promise<void>;
  loadSaved: () => Promise<void>;
}

export function useAutoSave({
  participantId,
  problemId,
  enabled = true,
  debounceMs = AUTO_SAVE_DEBOUNCE,
  intervalMs = AUTO_SAVE_INTERVAL,
}: UseAutoSaveOptions): UseAutoSaveReturn {
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedCode, setSavedCode] = useState<string | null>(null);
  const [savedLanguage, setSavedLanguage] = useState<Language | null>(null);

  const codeRef = useRef<string>('');
  const languageRef = useRef<Language>('PYTHON');
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
  const intervalTimer = useRef<NodeJS.Timeout | null>(null);

  // Save function
  const save = useCallback(async (code: string, language: Language) => {
    if (!enabled || !participantId || !problemId) return;

    codeRef.current = code;
    languageRef.current = language;

    // Clear existing debounce timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Debounce the save
    debounceTimer.current = setTimeout(async () => {
      try {
        setIsSaving(true);
        setError(null);

        await autoSaveCode({
          participantId,
          problemId,
          code: codeRef.current,
          language: languageRef.current,
        });

        setLastSaved(new Date());
        setSavedCode(codeRef.current);
        setSavedLanguage(languageRef.current);
      } catch (err: any) {
        setError(err.message || 'Failed to auto-save');
      } finally {
        setIsSaving(false);
      }
    }, debounceMs);
  }, [enabled, participantId, problemId, debounceMs]);

  // Load saved code
  const loadSaved = useCallback(async () => {
    if (!participantId || !problemId) return;

    try {
      const saved = await getAutoSavedCode(participantId, problemId);
      if (saved) {
        setSavedCode(saved.code);
        setSavedLanguage(saved.language as Language);
        codeRef.current = saved.code;
        languageRef.current = saved.language as Language;
      }
    } catch (err) {
      // No saved code, that's okay
    }
  }, [participantId, problemId]);

  // Set up periodic save interval
  useEffect(() => {
    if (!enabled) return;

    intervalTimer.current = setInterval(() => {
      if (codeRef.current && codeRef.current.trim().length > 0) {
        save(codeRef.current, languageRef.current);
      }
    }, intervalMs);

    return () => {
      if (intervalTimer.current) {
        clearInterval(intervalTimer.current);
      }
    };
  }, [enabled, intervalMs, save]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
      if (intervalTimer.current) {
        clearInterval(intervalTimer.current);
      }
    };
  }, []);

  // Load saved code on mount
  useEffect(() => {
    loadSaved();
  }, [loadSaved]);

  return {
    lastSaved,
    isSaving,
    error,
    savedCode,
    savedLanguage,
    save,
    loadSaved,
  };
}

export default useAutoSave;