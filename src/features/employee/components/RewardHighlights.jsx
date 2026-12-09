import { formatShortDate } from '../format'
import './employee.css'

// The two cards under the stats in Figma: "Most popular" rewards and "Recent recognition".
function RewardHighlights({ popular, recognition }) {
  return (
    <div className="emp-grid-2 emp-grid-equal">
      <section className="emp-card" aria-label="Most popular">
        <div className="emp-card-head">
          <h2>Most popular</h2>
        </div>
        <ul className="emp-records">
          {popular.map((r) => (
            <li key={r.id} className="emp-record">
              <span className="emp-record-text">
                {r.name} · {r.pointsRequired.toLocaleString('en-US')} points
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="emp-card" aria-label="Recent recognition">
        <div className="emp-card-head">
          <h2>Recent recognition</h2>
        </div>
        {recognition.length === 0 ? (
          <p className="emp-muted">Your recognition will show up here after your first check-in.</p>
        ) : (
          <ul className="emp-records">
            {recognition.map((t) => (
              <li key={t.id} className="emp-record">
                <span className="emp-record-text">
                  {t.label} · {formatShortDate(t.date)} · +{t.points} pts
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default RewardHighlights
