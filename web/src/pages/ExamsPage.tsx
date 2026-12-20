import { ChevronDown, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SnapshotModal } from '@/components/SnapshotModal';
import { Badge } from '@/components/ui/badge';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import type { ExamMap } from '@/types/gpe';

interface ExamsPageProps {
  exams: ExamMap;
  loading: boolean;
  error: string | null;
}

export function ExamsPage({ exams, loading, error }: ExamsPageProps) {
  const { t } = useI18n();
  const sortedExamEntries = useMemo(
    () => Object.entries(exams).sort(([a], [b]) => Number(b) - Number(a)),
    [exams],
  );

  const [openKey, setOpenKey] = useState<string | null>(null);
  const [selectedProblem, setSelectedProblem] = useState<{ pid: string; name: string } | null>(null);

  const effectiveOpenKey = openKey ?? sortedExamEntries[0]?.[0] ?? null;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.exams.title}</h1>
        <p className="text-sm text-muted-foreground">{t.exams.subtitle}</p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {formatMessage(t.exams.loadError, { error })}
        </div>
      )}

      {loading ? (
        <div className="rounded-lg border border-border bg-card p-10 text-center text-sm text-muted-foreground">
          {t.exams.loading}
        </div>
      ) : (
        <div className="space-y-3">
          {sortedExamEntries.map(([key, exam]) => {
            const isOpen = effectiveOpenKey === key;
            return (
              <div key={key} className="overflow-hidden rounded-lg border border-border bg-card">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenKey(isOpen ? '' : key)}
                  className="flex w-full items-center justify-between px-4 py-3.5 text-left transition-colors hover:bg-muted/50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex items-center gap-2.5">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    )}
                    <span className="font-mono text-xs font-medium text-primary tabular-nums">
                      {exam.examTime}
                    </span>
                    <span className="font-medium text-foreground">{exam.examName}</span>
                  </div>
                  <Badge variant="outline" className="font-mono tabular-nums">
                    {formatMessage(t.exams.problemCount, { count: exam.problems.length })}
                  </Badge>
                </button>

                {isOpen && (
                  <div className="overflow-x-auto border-t border-border">
                    <table className="w-full border-collapse text-sm">
                      <thead className="bg-muted/50 text-xs font-semibold text-muted-foreground">
                        <tr>
                          <th className="px-4 py-2.5 text-left">{t.exams.colProblem}</th>
                          <th className="px-4 py-2.5 text-right">{t.exams.colAcceptRate}</th>
                          <th className="px-4 py-2.5 text-right">{t.exams.colOnsite}</th>
                          <th className="px-4 py-2.5 text-right">{t.exams.colAccess}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {exam.problems.map((problem) => (
                          <tr key={problem.pid} className="hover:bg-muted/30">
                            <td className="px-4 py-2.5">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => setSelectedProblem({ pid: problem.pid, name: problem.name })}
                                  className="font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                                >
                                  {problem.name}
                                </button>
                                {problem.category.map((cat) => (
                                  <Badge key={cat} variant="secondary">
                                    {cat}
                                  </Badge>
                                ))}
                              </div>
                            </td>
                            <td className="px-4 py-2.5 text-right font-mono tabular-nums">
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
