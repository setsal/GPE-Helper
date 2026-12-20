import { Check, Clock, Copy, ExternalLink, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import { sanitizeHtml } from '@/lib/sanitize';
import type { ParsedSnapshotData, ProblemSnapshotData } from '@/types/gpe';

interface SnapshotModalProps {
  problemId: string | null;
  problemName?: string;
  onClose: () => void;
}

function CopyButton({ text, label, copiedLabel }: { text: string; label: string; copiedLabel: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <Button variant="ghost" size="sm" onClick={handleCopy} className="h-7 gap-1 px-2 text-xs">
      {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </Button>
  );
}

export function SnapshotModal({ problemId, problemName, onClose }: SnapshotModalProps) {
  const { t } = useI18n();
  const [parsed, setParsed] = useState<ParsedSnapshotData | null>(null);
  const [fallbackHtml, setFallbackHtml] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!problemId) return;
    const id = problemId;
    const controller = new AbortController();

    async function fetchSnapshot() {
      try {
        setLoading(true);
        setError(null);
        setParsed(null);
        setFallbackHtml('');

        const parsedRes = await fetch(`/question_snapshots/parsed/${encodeURIComponent(id)}.json`, {
          signal: controller.signal,
        });

        if (parsedRes.ok) {
          const data = (await parsedRes.json()) as ParsedSnapshotData;
          setParsed(data);
          return;
        }

        const rawRes = await fetch(`/question_snapshots/contents/${encodeURIComponent(id)}.json`, {
          signal: controller.signal,
        });
        if (!rawRes.ok) {
          throw new Error(t.snapshot.notFound);
        }
        const rawJson = (await rawRes.json()) as ProblemSnapshotData;
        setFallbackHtml(sanitizeHtml(rawJson.content ?? ''));
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError(err instanceof Error ? err.message : t.snapshot.loadFailed);
        }
      } finally {
        setLoading(false);
      }
    }

    fetchSnapshot();
    return () => controller.abort();
  }, [problemId, t.snapshot.notFound, t.snapshot.loadFailed]);

  useEffect(() => {
    if (!problemId) return;
    const prevOverflow = document.body.style.overflow;
    const prevFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      prevFocused?.focus();
    };
  }, [problemId, onClose]);

  if (!problemId) return null;

  const displayTitle = parsed?.title || problemName || `Problem ${problemId}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="snapshot-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div className="space-y-1.5">
            <h2 id="snapshot-modal-title" className="font-mono text-base font-semibold sm:text-lg">
              {displayTitle}
            </h2>
            {parsed && (
              <div className="flex flex-wrap items-center gap-2">
                {parsed.timeLimit && (
                  <Badge variant="outline" className="gap-1 font-mono text-xs">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatMessage(t.snapshot.timeLimit, { limit: parsed.timeLimit })}
                  </Badge>
                )}
                {parsed.sourceUrl && (
                  <a
                    href={parsed.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <span>{t.snapshot.originalLink}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}
          </div>
          <Button
            ref={closeButtonRef}
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={t.snapshot.closeAria}
            className="h-10 w-10 shrink-0"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-6">
          {loading && (
            <div className="flex items-center justify-center gap-2 py-12 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t.snapshot.loading}</span>
            </div>
          )}

          {error && (
            <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
              {error}
            </div>
          )}

          {!loading && !error && parsed && (
            <div className="space-y-6">
              {parsed.sections.map((section, idx) => (
                <section key={`${section.heading}-${idx}`} className="space-y-2">
                  {section.heading && (
                    <h3 className="border-b border-border pb-1.5 text-sm font-semibold uppercase tracking-wide text-primary">
                      {section.heading}
                    </h3>
                  )}
                  <div
                    className="space-y-3 text-sm leading-relaxed text-foreground/90 sm:text-base [&_img]:my-3 [&_img]:max-w-full [&_img]:rounded-md [&_img]:border [&_img]:border-border [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-border [&_td]:p-2 [&_th]:border [&_th]:border-border [&_th]:bg-muted/50 [&_th]:p-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(section.html) }}
                  />
                </section>
              ))}

              {parsed.samples.length > 0 && (
                <section className="space-y-3">
                  {parsed.samples.map((sample, idx) => (
                    <div key={idx} className="grid gap-3 md:grid-cols-2">
                      <div className="overflow-hidden rounded-lg border border-border bg-muted/40">
                        <div className="flex items-center justify-between border-b border-border bg-muted/70 px-3 py-1.5">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {t.snapshot.sampleInput}
                            {parsed.samples.length > 1 ? ` #${idx + 1}` : ''}
                          </span>
                          <CopyButton
                            text={sample.input}
                            label={t.snapshot.copy}
                            copiedLabel={t.snapshot.copied}
                          />
                        </div>
                        <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground whitespace-pre">
                          {sample.input}
                        </pre>
                      </div>

                      <div className="overflow-hidden rounded-lg border border-border bg-muted/40">
                        <div className="flex items-center justify-between border-b border-border bg-muted/70 px-3 py-1.5">
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {t.snapshot.sampleOutput}
                            {parsed.samples.length > 1 ? ` #${idx + 1}` : ''}
                          </span>
                          <CopyButton
                            text={sample.output}
                            label={t.snapshot.copy}
                            copiedLabel={t.snapshot.copied}
                          />
                        </div>
                        <pre className="overflow-x-auto p-3 font-mono text-xs leading-relaxed text-foreground whitespace-pre">
                          {sample.output}
                        </pre>
                      </div>
                    </div>
                  ))}
                </section>
              )}

              {(parsed.metadata.source || parsed.metadata.keyword) && (
                <div className="flex flex-wrap gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                  {parsed.metadata.source && (
                    <Badge variant="secondary">
                      {t.snapshot.source}: {parsed.metadata.source}
                    </Badge>
                  )}
                  {parsed.metadata.keyword && (
                    <Badge variant="outline">
                      {t.snapshot.keyword}: {parsed.metadata.keyword}
                    </Badge>
                  )}
                </div>
              )}
            </div>
          )}

          {!loading && !error && !parsed && fallbackHtml && (
            <div
              className="space-y-3 text-sm leading-relaxed [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:font-mono"
              dangerouslySetInnerHTML={{ __html: fallbackHtml }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
