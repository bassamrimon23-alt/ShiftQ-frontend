import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';

// allowedRoles اختياري: <ProtectedRoute allowedRoles={['hr']}>
export default function ProtectedRoute({ children, allowedRoles }) {
  const { status, user } = useAuthStore();

  if (status !== 'authenticated') return <Navigate to="/login" replace />;

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="card">
        <h1>403</h1>
        <p className="muted">You don't have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
