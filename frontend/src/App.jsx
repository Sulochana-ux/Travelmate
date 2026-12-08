import React, { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminRoute from './components/AdminRoute';
import { wakeUpBackend } from './services/api';

const Home = lazy(() => import('./pages/Home'));
const PlanTrip = lazy(() => import('./pages/PlanTrip'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Auth = lazy(() => import('./pages/Auth'));
const Itinerary = lazy(() => import('./pages/Itinerary'));
const Explore = lazy(() => import('./pages/Explore'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));

const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const RouteFallback = () => (
  <div style={{ minHeight: '60dvh', display: 'grid', placeItems: 'center', padding: '120px 1.5rem 3rem' }}>
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', color: 'var(--text-secondary)', fontWeight: 600 }}>
      <Loader2 size={20} className="spin-icon" aria-hidden="true" />
      <span>Loading page...</span>
    </div>
  </div>
);

function App() {
  const [backendStatus, setBackendStatus] = useState('idle');
  const [wakeDismissed, setWakeDismissed] = useState(false);

  useEffect(() => {
    wakeUpBackend();
    const handleStatus = (event) => {
      const next = event.detail?.status || 'idle';
      setBackendStatus(next);
      if (next === 'waking') {
        setWakeDismissed(false);
      }
    };
    window.addEventListener('backendStatus', handleStatus);
    return () => window.removeEventListener('backendStatus', handleStatus);
  }, []);

  return (
    <Router>
      <ScrollToTop />
      <div className="app">
        <Navbar />
        {backendStatus === 'waking' && !wakeDismissed && (
          <div className="backend-wake-banner" role="status" aria-live="polite">
            <Loader2 size={15} className="spin-icon" aria-hidden="true" />
            <span>Waking up TravelMate server (first request can take ~20-30s)...</span>
            <button
              type="button"
              className="wake-dismiss"
              onClick={() => setWakeDismissed(true)}
              aria-label="Dismiss server wake-up notice"
            >
              ✕
            </button>
          </div>
        )}
        <main className="app-main">
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/explore" element={<Explore />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/plan" element={<PlanTrip />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
              <Route path="/trip/:id" element={<Itinerary />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
