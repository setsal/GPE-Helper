import { useCallback, useEffect, useState } from 'react';
import type { ExamMap, ProblemItem } from '@/types/gpe';

const FAVORITE_KEY = 'gpe-favorite';
const SOLVED_KEY = 'gpe-solved';

function readPidSet(storageKey: string): Set<string> {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(
        parsed
          .filter((id): id is string | number => typeof id === 'string' || typeof id === 'number')
          .map((id) => String(id)),
      );
    }
  } catch {
    // Ignore malformed localStorage data
  }
  return new Set();
}

export function useGpeData() {
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [exams, setExams] = useState<ExamMap>({});
  const [favorites, setFavorites] = useState<Set<string>>(() => readPidSet(FAVORITE_KEY));
  const [solved, setSolved] = useState<Set<string>>(() => readPidSet(SOLVED_KEY));
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        setLoading(true);
        setError(null);
        const [examsRes, problemsRes] = await Promise.all([
          fetch('/exams.json', { signal: controller.signal }),
          fetch('/problems.json', { signal: controller.signal }),
        ]);

        if (!examsRes.ok || !problemsRes.ok) {
          throw new Error('Failed to load GPE dataset');
        }

        const [examsData, problemsData] = (await Promise.all([
          examsRes.json(),
          problemsRes.json(),
        ])) as [ExamMap, ProblemItem[]];

        setExams(examsData);
        setProblems(problemsData);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      } finally {
        setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, []);

  const toggleFavorite = useCallback((pid: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) {
        next.delete(pid);
      } else {
        next.add(pid);
      }
      localStorage.setItem(FAVORITE_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const toggleSolved = useCallback((pid: string) => {
    setSolved((prev) => {
      const next = new Set(prev);
      if (next.has(pid)) {
        next.delete(pid);
      } else {
        next.add(pid);
      }
      localStorage.setItem(SOLVED_KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);

  const clearSolved = useCallback(() => {
    setSolved(new Set());
    localStorage.removeItem(SOLVED_KEY);
  }, []);

  return {
    problems,
    exams,
    favorites,
    toggleFavorite,
    solved,
    toggleSolved,
    clearSolved,
    loading,
    error,
  };
}
