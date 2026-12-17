import './employee.css'

// Small accessible progress bar used for rewards and streak progress.
function ProgressBar({ value, label, tone = 'brand' }) {
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div
      className="emp-progress"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
    >
      <div className={`emp-progress-fill emp-progress-${tone}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export default ProgressBar
