import { Ambulance, ArrowRight, BookOpen, CalendarDays, Flame, Heart, Info, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SnapshotModal } from '@/components/SnapshotModal';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button-variants';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import { translateTag } from '@/i18n/tags';
import { cn } from '@/lib/utils';
import type { ProblemItem } from '@/types/gpe';

interface HomePageProps {
  problems: ProblemItem[];
  totalProblems: number;
  totalExams: number;
  favoriteCount: number;
  loading: boolean;
}

export function HomePage({ problems, totalProblems, totalExams, favoriteCount, loading }: HomePageProps) {
  const { t, locale } = useI18n();
  const [selectedProblem, setSelectedProblem] = useState<{ pid: string; name: string } | null>(null);

  const topPicks = useMemo(() => {
    return [...problems]
      .sort((a, b) => {
        const ratingDiff = (b.rating ?? 0) - (a.rating ?? 0);
        if (ratingDiff !== 0) return ratingDiff;
        const appDiff = (b.Appearance ?? 0) - (a.Appearance ?? 0);
        if (appDiff !== 0) return appDiff;
        return b.AcceptRate - a.AcceptRate;
      })
      .slice(0, 6);
  }, [problems]);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-accent/10 p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-primary">
            <Ambulance className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.home.badge}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t.home.title}
          </h1>
          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            {t.home.subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/problems" className={buttonVariants({ size: 'lg' })}>
              {t.home.ctaProblems}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/exams" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
              {t.home.ctaExams}
            </Link>
          </div>
        </div>
      </section>

      <section aria-label={t.home.statsAria} className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/problems"
          className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Card className="h-full transition-colors duration-150 group-hover:border-primary/40">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
                  {t.home.statProblemsTitle}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </CardDescription>
              <CardTitle className="font-mono text-3xl tabular-nums">
                {loading ? (
                  <span className="inline-block h-8 w-20 animate-pulse rounded-md bg-muted" />
                ) : (
                  totalProblems
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {t.home.statProblemsDesc}
            </CardContent>
          </Card>
        </Link>

        <Link
          to="/exams"
          className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Card className="h-full transition-colors duration-150 group-hover:border-primary/40">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <CalendarDays className="h-4 w-4 text-secondary" aria-hidden="true" />
                  {t.home.statExamsTitle}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </CardDescription>
              <CardTitle className="font-mono text-3xl tabular-nums">
                {loading ? (
                  <span className="inline-block h-8 w-16 animate-pulse rounded-md bg-muted" />
                ) : (
                  totalExams
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {t.home.statExamsDesc}
            </CardContent>
          </Card>
        </Link>

        <Link
          to="/problems?favorites=1"
          className="group block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Card className="h-full transition-colors duration-150 group-hover:border-primary/40">
            <CardHeader className="pb-2">
              <CardDescription className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-accent" aria-hidden="true" />
                  {t.home.statFavoritesTitle}
                </span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-primary"
                  aria-hidden="true"
                />
              </CardDescription>
              <CardTitle className="font-mono text-3xl tabular-nums">
                {favoriteCount}
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              {t.home.statFavoritesDesc}
            </CardContent>
          </Card>
        </Link>
      </section>

      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/5 px-5 py-3.5 text-sm sm:flex-row sm:items-center">
        <div className="flex items-start gap-2.5 sm:items-center">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 sm:mt-0" aria-hidden="true" />
          <p className="text-foreground/90">{t.home.contributeBanner}</p>
        </div>
        <Link
          to="/contribute"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
        >
          <span>{t.home.contributeBannerCta}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <section aria-labelledby="top-picks-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-accent" aria-hidden="true" />
            <h2 id="top-picks-heading" className="text-lg font-semibold tracking-tight">
              {t.home.topPicksTitle}
            </h2>
          </div>
          <Link
            to="/problems"
            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
          >
            <span>{t.home.topPicksMore}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-28 animate-pulse rounded-lg border border-border bg-card p-4"
                >
                  <div className="h-3 w-16 rounded bg-muted" />
                  <div className="mt-2.5 h-4 w-3/4 rounded bg-muted" />
                  <div className="mt-4 h-3 w-1/2 rounded bg-muted" />
                </div>
              ))
            : topPicks.map((item) => {
                const rating = item.rating ?? 0;
                return (
                  <button
                    key={item.pid}
                    type="button"
                    onClick={() => setSelectedProblem({ pid: item.pid, name: item.name })}
                    className={cn(
                      'flex flex-col justify-between rounded-lg border border-border bg-card p-4 text-left shadow-xs transition-colors duration-150',
                      'hover:border-primary/40 hover:bg-muted/30 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    )}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-muted-foreground tabular-nums">
                          #{item.pid}
                        </span>
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={formatMessage(t.problems.ratingAria, { rating })}
                        >
                          {[1, 2, 3].map((star) => (
                            <Star
                              key={star}
                              className={
                                star <= rating
                                  ? 'h-3.5 w-3.5 fill-accent text-accent'
                                  : 'h-3.5 w-3.5 text-muted-foreground/30'
                              }
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                      </div>
                      <p className="line-clamp-1 font-medium text-foreground">{item.name}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 text-xs">
                      <div className="flex flex-wrap gap-1 overflow-hidden">
                        {item.category.slice(0, 2).map((cat) => (
                          <Badge key={cat} variant="secondary" className="px-2 py-0 text-[11px]">
                            {translateTag(cat, locale)}
                          </Badge>
                        ))}
                      </div>
                      <span className="shrink-0 font-mono text-muted-foreground tabular-nums">
                        {formatMessage(t.home.topPicksMeta, {
                          count: item.Appearance ?? 0,
                          rate: item.AcceptRate,
                        })}
                      </span>
                    </div>
                  </button>
                );
              })}
        </div>
      </section>

      <SnapshotModal
        problemId={selectedProblem?.pid ?? null}
        problemName={selectedProblem?.name}
        onClose={() => setSelectedProblem(null)}
      />
    </div>
  );
}
