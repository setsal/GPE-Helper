import { Database, ExternalLink, FileCode2, GitPullRequest, HeartHandshake } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useI18n } from '@/i18n/i18nContext';

export function ContributePage() {
  const { t } = useI18n();

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t.contribute.title}</h1>
        <p className="text-sm text-muted-foreground sm:text-base">{t.contribute.subtitle}</p>
      </div>

      <Card className="border-primary/25 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <HeartHandshake className="h-5 w-5 text-primary" aria-hidden="true" />
            {t.contribute.storyTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-relaxed text-foreground/90 sm:text-base">
          <p>{t.contribute.storyP1}</p>
          <p>{t.contribute.storyP2}</p>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">{t.contribute.whatTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader className="pb-2">
              <Database className="mb-1 h-5 w-5 text-primary" aria-hidden="true" />
              <CardTitle className="text-base">{t.contribute.whatExamsTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{t.contribute.whatExamsDesc}</CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <FileCode2 className="mb-1 h-5 w-5 text-secondary" aria-hidden="true" />
              <CardTitle className="text-base">{t.contribute.whatSnapshotsTitle}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{t.contribute.whatSnapshotsDesc}</CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold tracking-tight">{t.contribute.stepsTitle}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm text-primary">{t.contribute.step1Title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{t.contribute.step1Desc}</CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm text-primary">{t.contribute.step2Title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{t.contribute.step2Desc}</CardDescription>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="font-mono text-sm text-primary">{t.contribute.step3Title}</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>{t.contribute.step3Desc}</CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <a
          href="https://github.com/setsal/GPE-Helper/blob/master/CONTRIBUTING.md"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-on-primary transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{t.contribute.ctaGuide}</span>
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>

        <a
          href="https://github.com/setsal/GPE-Helper/pulls"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-card px-5 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <GitPullRequest className="h-4 w-4" aria-hidden="true" />
          <span>{t.contribute.ctaPr}</span>
          <ExternalLink className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
