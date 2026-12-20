import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n/i18nContext';

export function NotFoundPage() {
  const { t } = useI18n();

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <p className="font-mono text-5xl font-bold text-primary">404</p>
      <h1 className="text-xl font-semibold">{t.notFound.title}</h1>
      <p className="text-sm text-muted-foreground">{t.notFound.desc}</p>
      <Link to="/">
        <Button>{t.notFound.backHome}</Button>
      </Link>
    </div>
  );
}
