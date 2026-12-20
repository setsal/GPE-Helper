import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/i18nContext';

export function Footer() {
  const [showTop, setShowTop] = useState(false);
  const { t } = useI18n();

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 240);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <footer className="mt-16 border-t border-border bg-card py-8 text-sm text-muted-foreground">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
        <p>{t.footer.tagline}</p>
        <div className="flex items-center gap-4">
          <a
            href="https://github.com/setsal/GPE-Helper"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            {t.footer.githubRepo}
          </a>
          <a
            href="https://github.com/setsal/GPE-Helper/blob/master/LICENSE"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            {t.footer.license}
          </a>
        </div>
      </div>

      {showTop && (
        <Button
          size="icon"
          variant="default"
          aria-label={t.footer.backToTop}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed right-6 bottom-6 z-40 rounded-full shadow-lg"
        >
          <ArrowUp className="h-4 w-4" aria-hidden="true" />
        </Button>
      )}
    </footer>
  );
}
