import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CheckInPage from './pages/CheckInPage.jsx';

export default function App() {
  const init = useAuthStore((s) => s.init);
  const status = useAuthStore((s) => s.status);

  // أول ما التطبيق يفتح: نحاول نرجّع الـ session (refresh)
  useEffect(() => {
    init();
  }, [init]);

  if (status === 'loading') {
    return <div className="center">Loading...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/check-in"
        element={
          <ProtectedRoute>
            <CheckInPage mode="in" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/check-out"
        element={
          <ProtectedRoute>
            <CheckInPage mode="out" />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
