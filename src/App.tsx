import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ErrorBoundary from '@/components/ErrorBoundary';
import Home from '@/containers/Home';

const ProtocolRoutes = React.lazy(() => import('@/containers/ProtocolRoutes'));

const App: React.FC = () => {
  const { pathname, search } = useLocation();
  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);

  return (
    <ErrorBoundary>
      <div className="app">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/protocol/*" element={
            <React.Suspense fallback={<div className="empty" role="status">正在加载实验…</div>}>
              <ProtocolRoutes />
            </React.Suspense>
          } />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </ErrorBoundary>
  );
};

export default App;