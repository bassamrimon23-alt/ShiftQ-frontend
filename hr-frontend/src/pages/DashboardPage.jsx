import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { attendanceService } from '../api/attendanceService';
import { toAppError } from '../api/errors';
import ErrorBanner from '../components/ErrorBanner.jsx';

const fmt = (iso) => (iso ? new Date(iso).toLocaleTimeString() : '—');

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const [today, setToday] = useState(null); // { shift, record }
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setToday(await attendanceService.getToday());
    } catch (e) {
      setError(toAppError(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const record = today && today.record;
  const canCheckIn = today && !record;
  const canCheckOut = record && record.checkInTime && !record.checkOutTime;

  return (
    <div className="card">
      <h1>Hello, {user.name}</h1>
      <p className="muted">Role: {user.role}</p>

      <h2>Today</h2>
      {loading && <p className="muted">Loading...</p>}
      <ErrorBanner error={error} onRetry={load} />

      {today && (
        <>
          <p className="muted">
            Shift: {today.shift.name} ({today.shift.startTime} – {today.shift.endTime})
          </p>
          <p>
            Status:{' '}
            {record ? <span className={`badge ${record.status}`}>{record.status}</span> : <span className="badge">not checked in</span>}
          </p>
          <p className="muted">
            In: {fmt(record && record.checkInTime)} · Out: {fmt(record && record.checkOutTime)}
          </p>

          <div className="row">
            {canCheckIn && <Link to="/check-in"><button>Check-in</button></Link>}
            {canCheckOut && <Link to="/check-out"><button>Check-out</button></Link>}
          </div>
        </>
      )}

      <button className="secondary" onClick={logout}>
        Logout
      </button>
    </div>
  );
}
