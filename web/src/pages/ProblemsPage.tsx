import { ArrowDown, ArrowUp, ArrowUpDown, Heart, Search, Star } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SnapshotModal } from '@/components/SnapshotModal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatMessage, useI18n } from '@/i18n/i18nContext';
import type { ProblemItem } from '@/types/gpe';

interface ProblemsPageProps {
  problems: ProblemItem[];
  favorites: Set<string>;
  onToggleFavorite: (pid: string) => void;
  loading: boolean;
  error: string | null;
}

type SortKey = 'pid' | 'rating' | 'AcceptRate' | 'onsite' | 'access' | 'Appearance' | 'LastAppearance' | 'favorite';
type SortDir = 'asc' | 'desc';

function SortIcon({ active, dir }: { active: boolean; dir: SortDir }) {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-40" aria-hidden="true" />;
  return dir === 'asc'
    ? <ArrowUp className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
    : <ArrowDown className="h-3.5 w-3.5 text-primary" aria-hidden="true" />;
}

export function ProblemsPage({
  problems,
  favorites,
  onToggleFavorite,
  loading,
  error,
}: ProblemsPageProps) {
  const { t } = useI18n();
  const { id: routeProblemId } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedProblem, setSelectedProblem] = useState<{ pid: string; name: string } | null>(null);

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

  const sortedData = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = problems.filter((item) => {
      if (onlyFavorites && !favorites.has(item.pid)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.pid.toLowerCase().includes(q) ||
        item.category.some((cat) => cat.toLowerCase().includes(q))
      );
    });

    if (!sortKey) return filtered;

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      switch (sortKey) {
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
  }, [problems, favorites, query, onlyFavorites, sortKey, sortDir]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.problems.title}</h1>
          <p className="text-sm text-muted-foreground">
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
              className="pl-9"
            />
          </div>

          <Button
            variant={onlyFavorites ? 'accent' : 'outline'}
            onClick={() => setOnlyFavorites((prev) => !prev)}
            aria-pressed={onlyFavorites}
          >
            <Heart className={onlyFavorites ? 'h-4 w-4 fill-current' : 'h-4 w-4'} aria-hidden="true" />
            {t.problems.onlyFavorites}
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          {formatMessage(t.problems.loadError, { error })}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-border bg-card shadow-xs">
        <table className="w-full border-collapse text-sm">
          <thead className="border-b border-border bg-muted/60 text-xs font-semibold text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('pid')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colProblem}
                  <SortIcon active={sortKey === 'pid'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('rating')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colRating}
                  <SortIcon active={sortKey === 'rating'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('AcceptRate')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colAcceptRate}
                  <SortIcon active={sortKey === 'AcceptRate'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('onsite')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colOnsite}
                  <SortIcon active={sortKey === 'onsite'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('access')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colAccess}
                  <SortIcon active={sortKey === 'access'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('Appearance')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colAppearance}
                  <SortIcon active={sortKey === 'Appearance'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('LastAppearance')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colLastAppearance}
                  <SortIcon active={sortKey === 'LastAppearance'} dir={sortDir} />
                </button>
              </th>
              <th className="px-4 py-3 text-center whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => handleSort('favorite')}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-foreground cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                >
                  {t.problems.colFavorite}
                  <SortIcon active={sortKey === 'favorite'} dir={sortDir} />
                </button>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {loading ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                  {t.problems.loading}
                </td>
              </tr>
            ) : sortedData.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                  {t.problems.empty}
                </td>
              </tr>
            ) : (
              sortedData.map((item) => {
                const rating = item.rating ?? 0;
                const isFav = favorites.has(item.pid);
                return (
                  <tr key={item.pid} className="transition-colors hover:bg-muted/40">
                    <td className="px-4 py-3 align-middle">
                      <div className="flex min-w-[220px] flex-col gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProblem({ pid: item.pid, name: item.name })}
                          className="text-left font-medium text-primary hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
                        >
                          {item.name}
                        </button>
                        {item.category.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {item.category.map((cat) => (
                              <Badge key={cat} variant="secondary">
                                {cat}
                              </Badge>
                            ))}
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
                      <div className="font-medium">{item.AcceptRate}%</div>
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
