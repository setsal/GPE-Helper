import { ArrowDown, ArrowUp, ArrowUpDown, Check, CheckCircle2, Heart, RotateCcw, Search, Star, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { SnapshotModal } from '@/components/SnapshotModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import { translateTag } from '@/i18n/tags';
import { cn } from '@/lib/utils';
import type { ProblemItem } from '@/types/gpe';

interface ProblemsPageProps {
  problems: ProblemItem[];
  favorites: Set<string>;
  onToggleFavorite: (pid: string) => void;
  solved: Set<string>;
  onToggleSolved: (pid: string) => void;
  onClearSolved: () => void;
  loading: boolean;
  error: string | null;
}

type SortKey = 'solved' | 'pid' | 'rating' | 'AcceptRate' | 'onsite' | 'access' | 'Appearance' | 'LastAppearance' | 'favorite';
type SortDir = 'asc' | 'desc';
type SolvedFilter = 'all' | 'unsolved' | 'done';

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />;
  return dir === 'asc'
    ? <ArrowUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
    : <ArrowDown className="h-3.5 w-3.5 text-primary" aria-hidden="true" />;
}

function getAriaSort(active: boolean, dir: SortDir): 'ascending' | 'descending' | 'none' {
  if (!active) return 'none';
  return dir === 'asc' ? 'ascending' : 'descending';
}

function getAcRateTone(rate: number): string {
  if (rate >= 50) return 'text-emerald-700 dark:text-emerald-400';
  if (rate >= 25) return 'text-amber-700 dark:text-amber-400';
  return 'text-rose-700 dark:text-rose-400';
}

export function ProblemsPage({
  problems,
  favorites,
  onToggleFavorite,
  solved,
  onToggleSolved,
  onClearSolved,
  loading,
  error,
}: ProblemsPageProps) {
  const { t, locale } = useI18n();
  const { id: routeProblemId } = useParams<{ id?: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(() => searchParams.get('favorites') === '1');
  const [solvedFilter, setSolvedFilter] = useState<SolvedFilter>('all');
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedProblem, setSelectedProblem] = useState<{ pid: string; name: string } | null>(null);
  const [confirmingClearSolved, setConfirmingClearSolved] = useState(false);

  const activeSnapshot = useMemo(() => {
    if (selectedProblem) return selectedProblem;
    if (!routeProblemId) return null;
    const matched = problems.find((p) => p.pid === routeProblemId);
    return { pid: routeProblemId, name: matched?.name ?? `Problem ${routeProblemId}` };
  }, [selectedProblem, routeProblemId, problems]);

  const closeSnapshot = () => {
    setSelectedProblem(null);
    if (routeProblemId) {
      navigate('/problems', { replace: true });
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  const toggleFavoritesFilter = () => {
    setOnlyFavorites((prev) => {
      const next = !prev;
      if (searchParams.has('favorites')) {
        const updated = new URLSearchParams(searchParams);
        updated.delete('favorites');
        setSearchParams(updated, { replace: true });
      }
      return next;
    });
  };

  const hasActiveFilters = Boolean(
    query.trim() || onlyFavorites || solvedFilter !== 'all' || ratingFilter !== null || selectedCategory,
  );

  const resetFilters = () => {
    setQuery('');
    setOnlyFavorites(false);
    setSolvedFilter('all');
    setRatingFilter(null);
    setSelectedCategory(null);
    if (searchParams.has('favorites')) {
      const updated = new URLSearchParams(searchParams);
      updated.delete('favorites');
      setSearchParams(updated, { replace: true });
    }
  };

  const handleConfirmClearSolved = () => {
    onClearSolved();
    setConfirmingClearSolved(false);
  };

  const sortedData = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = problems.filter((item) => {
      if (onlyFavorites && !favorites.has(item.pid)) return false;
      if (solvedFilter === 'done' && !solved.has(item.pid)) return false;
      if (solvedFilter === 'unsolved' && solved.has(item.pid)) return false;
      if (ratingFilter !== null && (item.rating ?? 0) !== ratingFilter) return false;
      if (selectedCategory && !item.category.includes(selectedCategory)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.pid.toLowerCase().includes(q) ||
        item.category.some(
          (cat) => cat.toLowerCase().includes(q) || translateTag(cat, locale).toLowerCase().includes(q),
        )
      );
    });

    if (!sortKey) return filtered;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
        case 'solved':
          cmp = Number(solved.has(a.pid)) - Number(solved.has(b.pid));
          break;
        case 'pid':
          cmp = a.pid.localeCompare(b.pid, undefined, { numeric: true });
          break;
        case 'rating':
          cmp = (a.rating ?? 0) - (b.rating ?? 0);
          break;
        case 'AcceptRate':
          cmp = a.AcceptRate - b.AcceptRate;
          break;
        case 'onsite':
          cmp = a.onsite - b.onsite;
          break;
        case 'access':
          cmp = a.access - b.access;
          break;
        case 'Appearance':
          cmp = (a.Appearance ?? 0) - (b.Appearance ?? 0);
          break;
        case 'LastAppearance':
          cmp = (a.LastAppearance ?? '').localeCompare(b.LastAppearance ?? '');
          break;
        case 'favorite':
          cmp = Number(favorites.has(a.pid)) - Number(favorites.has(b.pid));
          break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [problems, favorites, solved, locale, query, onlyFavorites, solvedFilter, ratingFilter, selectedCategory, sortKey, sortDir]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight">{t.problems.title}</h1>
            {problems.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-xs font-medium text-emerald-700 dark:text-emerald-300 tabular-nums">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {formatMessage(t.problems.solvedProgress, {
                  solved: solved.size,
                  total: problems.length,
                })}
              </span>
            )}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatMessage(t.problems.subtitle, { count: sortedData.length })}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.problems.searchPlaceholder}
              aria-label={t.problems.searchAria}
              className="pr-8 pl-9"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label={t.problems.clearSearchAria}
                className="absolute top-1/2 right-2 -translate-y-1/2 rounded-xs p-1 text-muted-foreground hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <Button
            variant={onlyFavorites ? 'accent' : 'outline'}
            onClick={toggleFavoritesFilter}
            aria-pressed={onlyFavorites}
          >
            <Heart className={onlyFavorites ? 'h-4 w-4 fill-current' : 'h-4 w-4'} aria-hidden="true" />
            {t.problems.onlyFavorites}
          </Button>

          {solved.size > 0 && (
            confirmingClearSolved ? (
              <div className="inline-flex items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/10 p-0.5 pl-2">
                <span className="text-xs font-medium text-destructive">
                  {t.problems.confirmClearSolved}
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={handleConfirmClearSolved}
                >
                  {t.problems.clearSolved.replace(' ({count})', '')}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-xs"
                  onClick={() => setConfirmingClearSolved(false)}
                >
                  {t.problems.cancelClear}
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => setConfirmingClearSolved(true)}
                className="text-muted-foreground hover:border-destructive/40 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>{formatMessage(t.problems.clearSolved, { count: solved.size })}</span>
              </Button>
            )
          )}
        </div>
      </div>

      {/* Filter bar: rating pills + solved status pills + active category chip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.problems.filterRatingAria}>
            <button
              type="button"
              onClick={() => setRatingFilter(null)}
              aria-pressed={ratingFilter === null}
              className={cn(
                'inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                ratingFilter === null
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              {t.problems.filterAllRatings}
            </button>
            {[3, 2, 1].map((stars) => (
              <button
                key={stars}
                type="button"
                onClick={() => setRatingFilter((prev) => (prev === stars ? null : stars))}
                aria-pressed={ratingFilter === stars}
                aria-label={formatMessage(t.problems.ratingAria, { rating: stars })}
                className={cn(
                  'inline-flex h-8 items-center gap-0.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  ratingFilter === stars
                    ? 'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {Array.from({ length: stars }).map((_, idx) => (
                  <Star key={idx} className="h-3.5 w-3.5 fill-accent text-accent" aria-hidden="true" />
                ))}
              </button>
            ))}
          </div>

          <div
            className="inline-flex h-8 items-center rounded-md border border-border bg-card p-0.5"
            role="group"
            aria-label={t.problems.filterSolvedAria}
          >
            {(['all', 'unsolved', 'done'] as const).map((status) => {
              const label =
                status === 'all'
                  ? t.problems.filterSolvedAll
                  : status === 'unsolved'
                    ? t.problems.filterSolvedUnsolved
                    : t.problems.filterSolvedDone;
              const active = solvedFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setSolvedFilter(status)}
                  aria-pressed={active}
                  className={cn(
                    'inline-flex h-7 items-center rounded-xs px-2.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    active
                      ? status === 'done'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-primary/10 text-primary'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {selectedCategory && (
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              className="inline-flex h-8 items-center gap-1 rounded-md border border-primary/30 bg-primary/10 px-2.5 text-xs font-medium text-primary hover:bg-primary/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>{translateTag(selectedCategory, locale)}</span>
              <X className="h-3 w-3" aria-hidden="true" />
            </button>
          )}
        </div>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={resetFilters} className="h-8 gap-1 text-xs text-muted-foreground">
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.problems.resetFilters}</span>
          </Button>
        )}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {formatMessage(t.problems.loadError, { error })}
        </div>
      )}

      {/* Mobile card list (< md) */}
      <div className="space-y-2.5 md:hidden">
        {loading ? (
          Array.from({ length: 5 }).map((_, idx) => (
            <div key={idx} className="h-28 animate-pulse rounded-lg border border-border bg-card p-4">
              <div className="h-3 w-16 rounded bg-muted" />
              <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
              <div className="mt-4 h-3 w-1/2 rounded bg-muted" />
            </div>
          ))
        ) : sortedData.length === 0 ? (
          <div className="rounded-lg border border-border bg-card px-4 py-12 text-center text-sm text-muted-foreground">
            <p>{t.problems.empty}</p>
            {hasActiveFilters && (
              <Button variant="outline" size="sm" onClick={resetFilters} className="mt-3">
                {t.problems.resetFilters}
              </Button>
            )}
          </div>
        ) : (
          sortedData.map((item) => {
            const rating = item.rating ?? 0;
            const isFav = favorites.has(item.pid);
            const isSolved = solved.has(item.pid);
            return (
              <div
                key={item.pid}
                className={cn(
                  'relative rounded-lg border p-4 shadow-xs transition-colors active:bg-muted/40',
                  isSolved
                    ? 'border-emerald-500/35 bg-emerald-500/[0.04] hover:border-emerald-500/50'
                    : 'border-border bg-card hover:border-primary/40',
                )}
              >
                <div className="flex items-start justify-between gap-2.5">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={isSolved}
                    aria-label={formatMessage(
                      isSolved ? t.problems.unmarkSolvedAria : t.problems.markSolvedAria,
                      { name: item.name },
                    )}
                    onClick={() => onToggleSolved(item.pid)}
                    className="relative z-10 mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-md cursor-pointer hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                        isSolved
                          ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                          : 'border-muted-foreground/40 bg-background text-transparent',
                      )}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                    </span>
                  </button>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center gap-2">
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
                    <button
                      type="button"
                      onClick={() => setSelectedProblem({ pid: item.pid, name: item.name })}
                      className="text-left font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs after:absolute after:inset-0 after:content-['']"
                    >
                      {item.name}
                    </button>
                  </div>

                  <Button
                    variant={isFav ? 'accent' : 'outline'}
                    size="icon"
                    className="relative z-10 h-11 w-11 shrink-0"
                    aria-label={formatMessage(
                      isFav ? t.problems.removeFavoriteAria : t.problems.addFavoriteAria,
                      { name: item.name },
                    )}
                    aria-pressed={isFav}
                    onClick={() => onToggleFavorite(item.pid)}
                  >
                    <Heart className={isFav ? 'h-4 w-4 fill-current' : 'h-4 w-4'} aria-hidden="true" />
                  </Button>
                </div>

                {item.category.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {item.category.map((cat) => {
                      const label = translateTag(cat, locale);
                      return (
                        <button
                          key={cat}
                          type="button"
                          aria-label={formatMessage(t.problems.filterTagAria, { tag: label })}
                          onClick={() => setSelectedCategory((prev) => (prev === cat ? null : cat))}
                          className="relative z-10 cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <Badge variant={selectedCategory === cat ? 'default' : 'secondary'} className="px-2 py-0 text-[11px] leading-5">
                            {label}
                          </Badge>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-border/60 pt-2.5 text-xs font-mono tabular-nums">
                  <div>
                    <span className="text-muted-foreground">{t.problems.colAcceptRate}: </span>
                    <span className={cn('font-semibold', getAcRateTone(item.AcceptRate))}>
                      {item.AcceptRate}%
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">{t.problems.colOnsite}: </span>
                    <span>{item.onsite}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-muted-foreground">{t.problems.colAppearance}: </span>
                    <span>{item.Appearance ?? 0}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop data table (>= md) */}
      <div className="hidden overflow-x-auto rounded-lg border border-border bg-card shadow-xs md:block">
        <table className="w-full border-collapse text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs font-semibold text-muted-foreground">
            <tr>
              <th aria-sort={getAriaSort(sortKey === 'solved', sortDir)} className="w-14 px-3 py-3 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('solved')}
                  className={cn(
                    'inline-flex items-center gap-1 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'solved' && 'text-primary',
                  )}
                >
                  {t.problems.colSolved}
                  <SortIcon active={sortKey === 'solved'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'pid', sortDir)} className="px-4 py-3 text-left whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('pid')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'pid' && 'text-primary',
                  )}
                >
                  {t.problems.colProblem}
                  <SortIcon active={sortKey === 'pid'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'rating', sortDir)} className="px-4 py-3 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('rating')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'rating' && 'text-primary',
                  )}
                >
                  {t.problems.colRating}
                  <SortIcon active={sortKey === 'rating'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'AcceptRate', sortDir)} className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('AcceptRate')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'AcceptRate' && 'text-primary',
                  )}
                >
                  {t.problems.colAcceptRate}
                  <SortIcon active={sortKey === 'AcceptRate'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'onsite', sortDir)} className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('onsite')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'onsite' && 'text-primary',
                  )}
                >
                  {t.problems.colOnsite}
                  <SortIcon active={sortKey === 'onsite'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'access', sortDir)} className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('access')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'access' && 'text-primary',
                  )}
                >
                  {t.problems.colAccess}
                  <SortIcon active={sortKey === 'access'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'Appearance', sortDir)} className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('Appearance')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'Appearance' && 'text-primary',
                  )}
                >
                  {t.problems.colAppearance}
                  <SortIcon active={sortKey === 'Appearance'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'LastAppearance', sortDir)} className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('LastAppearance')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'LastAppearance' && 'text-primary',
                  )}
                >
                  {t.problems.colLastAppearance}
                  <SortIcon active={sortKey === 'LastAppearance'} dir={sortDir} />
                </button>
              </th>
              <th aria-sort={getAriaSort(sortKey === 'favorite', sortDir)} className="px-4 py-3 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('favorite')}
                  className={cn(
                    'inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs',
                    sortKey === 'favorite' && 'text-primary',
                  )}
                >
                  {t.problems.colFavorite}
                  <SortIcon active={sortKey === 'favorite'} dir={sortDir} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              Array.from({ length: 8 }).map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="px-3 py-3"><div className="mx-auto h-5 w-5 rounded bg-muted" /></td>
                  <td className="px-4 py-3">
                    <div className="h-4 w-48 rounded bg-muted" />
                    <div className="mt-1.5 h-3 w-24 rounded bg-muted" />
                  </td>
                  <td className="px-4 py-3"><div className="mx-auto h-4 w-14 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="ml-auto h-4 w-12 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="ml-auto h-4 w-8 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="ml-auto h-4 w-8 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="ml-auto h-4 w-8 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="ml-auto h-4 w-16 rounded bg-muted" /></td>
                  <td className="px-4 py-3"><div className="mx-auto h-9 w-9 rounded-md bg-muted" /></td>
                </tr>
              ))
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-12 text-center text-muted-foreground">
                  <p>{t.problems.empty}</p>
                  {hasActiveFilters && (
                    <Button variant="outline" size="sm" onClick={resetFilters} className="mt-3">
                      {t.problems.resetFilters}
                    </Button>
                  )}
                </td>
              </tr>
            ) : (
              sortedData.map((item) => {
                const rating = item.rating ?? 0;
                const isFav = favorites.has(item.pid);
                const isSolved = solved.has(item.pid);
                return (
                  <tr
                    key={item.pid}
                    className={cn(
                      'transition-colors',
                      isSolved
                        ? 'bg-emerald-500/[0.04] hover:bg-emerald-500/[0.08]'
                        : 'hover:bg-muted/40',
                    )}
                  >
                    <td className="px-3 py-3 text-center align-middle">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={isSolved}
                        aria-label={formatMessage(
                          isSolved ? t.problems.unmarkSolvedAria : t.problems.markSolvedAria,
                          { name: item.name },
                        )}
                        onClick={() => onToggleSolved(item.pid)}
                        className="mx-auto flex h-9 w-9 items-center justify-center rounded-md cursor-pointer hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span
                          className={cn(
                            'flex h-5 w-5 items-center justify-center rounded border transition-colors',
                            isSolved
                              ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500'
                              : 'border-muted-foreground/40 bg-background text-transparent hover:border-primary/60',
                          )}
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                        </span>
                      </button>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div className="flex min-w-[240px] flex-col gap-1.5">
                        <div className="flex items-baseline gap-2">
                          <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
                            #{item.pid}
                          </span>
                          <button
                            type="button"
                            onClick={() => setSelectedProblem({ pid: item.pid, name: item.name })}
                            className="text-left font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                          >
                            {item.name}
                          </button>
                        </div>
                        {item.category.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.category.map((cat) => {
                              const label = translateTag(cat, locale);
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  aria-label={formatMessage(t.problems.filterTagAria, { tag: label })}
                                  onClick={() => setSelectedCategory((prev) => (prev === cat ? null : cat))}
                                  className="cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                  <Badge
                                    variant={selectedCategory === cat ? 'default' : 'secondary'}
                                    className="px-2 py-0 text-[11px] leading-5"
                                  >
                                    {label}
                                  </Badge>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <div
                        className="flex items-center justify-center gap-0.5"
                        aria-label={formatMessage(t.problems.ratingAria, { rating })}
                      >
                        {[1, 2, 3].map((star) => (
                          <Star
                            key={star}
                            className={
                              star <= rating
                                ? 'h-4 w-4 fill-accent text-accent'
                                : 'h-4 w-4 text-muted-foreground/30'
                            }
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right align-middle font-mono tabular-nums">
                      <div className={cn('font-semibold', getAcRateTone(item.AcceptRate))}>
                        {item.AcceptRate}%
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {item.ACs}/{item.subs}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right align-middle font-mono tabular-nums">
                      {item.onsite}
                    </td>
                    <td className="px-4 py-3 text-right align-middle font-mono tabular-nums">
                      {item.access}
                    </td>
                    <td className="px-4 py-3 text-right align-middle font-mono tabular-nums">
                      {item.Appearance ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right align-middle font-mono text-xs tabular-nums whitespace-nowrap">
                      {item.LastAppearance || '—'}
                    </td>
                    <td className="px-4 py-3 text-center align-middle">
                      <Button
                        variant={isFav ? 'accent' : 'outline'}
                        size="icon"
                        aria-label={formatMessage(
                          isFav ? t.problems.removeFavoriteAria : t.problems.addFavoriteAria,
                          { name: item.name },
                        )}
                        aria-pressed={isFav}
                        onClick={() => onToggleFavorite(item.pid)}
                      >
                        <Heart className={isFav ? 'h-4 w-4 fill-current' : 'h-4 w-4'} aria-hidden="true" />
                      </Button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <SnapshotModal
        problemId={activeSnapshot?.pid ?? null}
        problemName={activeSnapshot?.name}
        onClose={closeSnapshot}
      />
    </div>
  );
}
