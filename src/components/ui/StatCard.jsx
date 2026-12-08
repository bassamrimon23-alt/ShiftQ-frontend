import './ui.css';

export default function StatCard({ label, value, hint, icon, tone = 'teal' }) {
  return (
    <div className="card stat-card">
      <div className="stat-label">{label}</div>
      <span className={`stat-icon tone-${tone}`}>{icon}</span>
      <div className="stat-value">{value}</div>
      <div className="stat-hint">{hint}</div>
    </div>
  );
}
