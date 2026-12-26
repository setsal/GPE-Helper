import { ChevronDown, ChevronRight, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SnapshotModal } from '@/components/SnapshotModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import { translateTag } from '@/i18n/tags';
import type { ExamMap } from '@/types/gpe';

interface ExamsPageProps {
  exams: ExamMap;
  loading: boolean;
  error: string | null;
}

export function ExamsPage({ exams, loading, error }: ExamsPageProps) {
  const { t, locale } = useI18n();
  const sortedExamEntries = useMemo(
    () => Object.entries(exams).sort(([a], [b]) => Number(b) - Number(a)),
    [exams],
  );

  const [toggledKeys, setToggledKeys] = useState<Set<string>>(() => new Set());
  const [allExpanded, setAllExpanded] = useState<boolean | null>(null);
  const [selectedProblem, setSelectedProblem] = useState<{ pid: string; name: string } | null>(null);

  const firstKey = sortedExamEntries[0]?.[0];

  const isKeyOpen = (key: string) => {
    if (allExpanded === true) return !toggledKeys.has(key);
    if (allExpanded === false) return toggledKeys.has(key);
    const defaultOpen = key === firstKey;
    return toggledKeys.has(key) ? !defaultOpen : defaultOpen;
  };

  const toggleKey = (key: string) => {
    setToggledKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const areAllOpen = sortedExamEntries.length > 0 && sortedExamEntries.every(([k]) => isKeyOpen(k));

  const handleToggleAll = () => {
    setAllExpanded(!areAllOpen);
    setToggledKeys(new Set());
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.exams.title}</h1>
          <p className="text-sm text-muted-foreground">{t.exams.subtitle}</p>
        </div>

        {!loading && sortedExamEntries.length > 0 && (
          <Button variant="outline" size="sm" onClick={handleToggleAll} className="self-start sm:self-auto">
            {areAllOpen ? (
              <>
                <ChevronsDownUp className="h-4 w-4" aria-hidden="true" />
                <span>{t.exams.collapseAll}</span>
              </>
            ) : (
              <>
                <ChevronsUpDown className="h-4 w-4" aria-hidden="true" />
                <span>{t.exams.expandAll}</span>
              </>
            )}
          </Button>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {formatMessage(t.exams.loadError, { error })}
        </div>
      )}

      {loading ? (
        <div className="space-y-3" aria-label={t.exams.loading}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-14 animate-pulse rounded-lg border border-border bg-card px-4 py-3.5">
              <div className="flex items-center justify-between">
                <div className="h-4 w-56 rounded bg-muted" />
                <div className="h-5 w-16 rounded-full bg-muted" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {sortedExamEntries.map(([key, exam]) => {
            const isOpen = isKeyOpen(key);
            return (
              <div key={key} className="overflow-hidden rounded-lg border border-border bg-card shadow-xs">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleKey(key)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    )}
                    <span className="shrink-0 font-mono text-xs font-medium text-primary tabular-nums">
                      {exam.examTime}
                    </span>
                    <span className="truncate font-medium text-foreground">{exam.examName}</span>
                  </div>
                  <Badge variant="outline" className="shrink-0 font-mono tabular-nums">
                    {formatMessage(t.exams.problemCount, { count: exam.problems.length })}
                  </Badge>
                </button>

                {isOpen && (
                  <div className="overflow-x-auto border-t border-border">
                    <table className="w-full border-collapse text-sm">
                      <thead className="bg-muted/50 text-xs font-semibold text-muted-foreground">
                        <tr>
                          <th className="px-4 py-2.5 text-left whitespace-nowrap">{t.exams.colProblem}</th>
                          <th className="px-4 py-2.5 text-right whitespace-nowrap">{t.exams.colAcceptRate}</th>
                          <th className="px-4 py-2.5 text-right whitespace-nowrap">{t.exams.colOnsite}</th>
                          <th className="px-4 py-2.5 text-right whitespace-nowrap">{t.exams.colAccess}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {exam.problems.map((problem) => (
                          <tr key={problem.pid} className="transition-colors hover:bg-muted/30">
                            <td className="px-4 py-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                                  #{problem.pid}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setSelectedProblem({ pid: problem.pid, name: problem.name })}
                                  className="text-left font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                                >
                                  {problem.name}
                                </button>
                                {problem.category.map((cat) => (
                                  <Badge key={cat} variant="secondary">
                                    {translateTag(cat, locale)}
                                  </Badge>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums whitespace-nowrap">
                              {problem.AcceptRate}% ({problem.ACs}/{problem.subs})
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                              {problem.onsite}
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                              {problem.access}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <SnapshotModal
        problemId={selectedProblem?.pid ?? null}
        problemName={selectedProblem?.name}
        onClose={() => setSelectedProblem(null)}
      />
    </div>
  );
}
