import { ExternalLink, Heart, History, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/i18n/i18nContext';

export function AboutPage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.about.title}</h1>
        <p className="text-sm text-muted-foreground">{t.about.subtitle}</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
          <img
            src="/happy.gif"
            alt={t.about.avatarAlt}
            className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover"
          />
          <div>
            <CardTitle className="text-lg">{t.about.originalTitle}</CardTitle>
            <p className="mt-1 text-xs font-mono text-muted-foreground">
              {t.about.originalBadge}
            </p>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
          <p>{t.about.originalP1}</p>
          <p>{t.about.originalP2}</p>
          <p>{t.about.originalP3}</p>
          <p>{t.about.originalP4}</p>
        </CardContent>
      </Card>

      <Card className="border-primary/25 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <History className="h-5 w-5 text-primary" aria-hidden="true" />
            {t.about.revampTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
          <p>{t.about.revampP1}</p>
          <p>{t.about.revampP2}</p>
        </CardContent>
      </Card>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <Link to="/problems">
          <Button>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {t.about.ctaProblems}
          </Button>
        </Link>
        <a
          href="https://github.com/setsal/GPE-Helper"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-card px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Heart className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>{t.about.ctaStar}</span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
        <a
          href="https://blog.setsal.dev/gpe-helper/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-1.5 rounded-md px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{t.about.ctaBlog}</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
