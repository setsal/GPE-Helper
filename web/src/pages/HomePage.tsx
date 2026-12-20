import { Ambulance, ArrowRight, BookOpen, CalendarDays, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/i18n/i18nContext';

interface HomePageProps {
  totalProblems: number;
  totalExams: number;
  favoriteCount: number;
  loading: boolean;
}

export function HomePage({ totalProblems, totalExams, favoriteCount, loading }: HomePageProps) {
  const { t } = useI18n();

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-accent/10 p-6 sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-primary">
            <Ambulance className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.home.badge}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {t.home.title}
          </h1>
          <p className="text-base text-muted-foreground sm:text-lg">
            {t.home.subtitle}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/problems">
              <Button size="lg">
                {t.home.ctaProblems}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link to="/exams">
              <Button variant="outline" size="lg">
                {t.home.ctaExams}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section aria-label={t.home.statsAria} className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
              {t.home.statProblemsTitle}
            </CardDescription>
            <CardTitle className="font-mono text-3xl tabular-nums">
              {loading ? '—' : totalProblems}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {t.home.statProblemsDesc}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <CalendarDays className="h-4 w-4 text-secondary" aria-hidden="true" />
              {t.home.statExamsTitle}
            </CardDescription>
            <CardTitle className="font-mono text-3xl tabular-nums">
              {loading ? '—' : totalExams}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {t.home.statExamsDesc}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-accent" aria-hidden="true" />
              {t.home.statFavoritesTitle}
            </CardDescription>
            <CardTitle className="font-mono text-3xl tabular-nums">
              {favoriteCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {t.home.statFavoritesDesc}
          </CardContent>
        </Card>
      </section>

      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-border bg-card px-5 py-3.5 text-sm sm:flex-row sm:items-center">
        <p className="text-muted-foreground">{t.home.contributeBanner}</p>
        <Link
          to="/contribute"
          className="inline-flex shrink-0 items-center gap-1 font-medium text-primary hover:underline"
        >
          <span>{t.home.contributeBannerCta}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
