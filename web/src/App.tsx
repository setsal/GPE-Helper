import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { useGpeData } from '@/hooks/useGpeData';
import { useTheme } from '@/hooks/useTheme';
import { I18nProvider } from '@/i18n/I18nProvider';
import { initAnalytics, trackPageView } from '@/lib/analytics';
import { AboutPage } from '@/pages/AboutPage';
import { ContributePage } from '@/pages/ContributePage';
import { ExamsPage } from '@/pages/ExamsPage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ProblemsPage } from '@/pages/ProblemsPage';

function RouteTracker() {
  const location = useLocation();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    trackPageView(`${location.pathname}${location.search}`);
  }, [location.pathname, location.search]);

  return null;
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const { problems, exams, favorites, toggleFavorite, loading, error } = useGpeData();

  return (
    <I18nProvider>
      <BrowserRouter>
        <RouteTracker />
        <div className="flex min-h-screen flex-col bg-background text-foreground">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-on-primary focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-ring"
          >
            Skip to content
          </a>
          <Navbar theme={theme} onToggleTheme={toggleTheme} />
          <main id="main-content" className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    problems={problems}
                    totalProblems={problems.length}
                    totalExams={Object.keys(exams).length}
                    favoriteCount={favorites.size}
                    loading={loading}
                  />
                }
              />
              <Route
                path="/problems"
                element={
                  <ProblemsPage
                    problems={problems}
                    favorites={favorites}
                    onToggleFavorite={toggleFavorite}
                    loading={loading}
                    error={error}
                  />
                }
              />
              <Route
                path="/problems/:id"
                element={
                  <ProblemsPage
                    problems={problems}
                    favorites={favorites}
                    onToggleFavorite={toggleFavorite}
                    loading={loading}
                    error={error}
                  />
                }
              />
              <Route
                path="/exams"
                element={<ExamsPage exams={exams} loading={loading} error={error} />}
              />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contribute" element={<ContributePage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </BrowserRouter>
    </I18nProvider>
  );
}
