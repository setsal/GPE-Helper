import { useCallback, useEffect, useState } from 'react';
import type { ExamMap, ProblemItem } from '@/types/gpe';

const FAVORITE_KEY = 'gpe-favorite';

function readFavoriteIds(): Set<string> {
  try {
    const raw = localStorage.getItem(FAVORITE_KEY);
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
  const [favorites, setFavorites] = useState<Set<string>>(readFavoriteIds);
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

  return {
    problems,
    exams,
    favorites,
    toggleFavorite,
    loading,
    error,
  };
}
