import { Route, Routes } from 'react-router-dom';
import { PortfolioContext } from './context/PortfolioContext';
import usePortfolioData from './hooks/usePortfolioData';
import Loader from './components/layout/Loader';
import Navbar from './components/layout/Navbar';
import ScrollManager from './components/layout/ScrollManager';
import HomePage from './pages/HomePage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import NotFoundPage from './pages/NotFoundPage';

function ErrorScreen({ onRetry }) {
  return (
    <main className="status-screen">
      <h1>Couldn’t load the portfolio</h1>
      <p>Please check your internet connection and try again.</p>
      <button type="button" className="btn btn--primary" onClick={onRetry}>
        Try again
      </button>
    </main>
  );
}

export default function App() {
  const portfolio = usePortfolioData();

  if (portfolio.status === 'loading') return <Loader />;
  if (portfolio.status === 'error') return <ErrorScreen onRetry={portfolio.reload} />;

  return (
    <PortfolioContext.Provider value={portfolio}>
      <ScrollManager />
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </PortfolioContext.Provider>
  );
}
