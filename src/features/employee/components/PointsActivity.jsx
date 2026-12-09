import { useState } from 'react'
import { formatShortDate } from '../format'
import './employee.css'

const PAGE = 6

// "Points activity": every point earned (+) or spent (−), tagged Green / Red / Black.
function PointsActivity({ activity, limit }) {
  const [expanded, setExpanded] = useState(false)
  const size = limit ?? PAGE
  const visible = expanded || limit === Infinity ? activity : activity.slice(0, size)
  return (
    <section className="emp-card" aria-label="Points activity">
      <div className="emp-card-head">
        <h2>Points activity</h2>
      </div>
      {activity.length === 0 ? (
        <p className="emp-muted">Your points will show up here after your first check-in.</p>
      ) : (
        <>
          <ul className="emp-records">
            {visible.map((t) => (
              <li key={t.id} className="emp-record">
                <span className="emp-record-text">
                  {t.label} · {formatShortDate(t.date)} · {t.points > 0 ? '+' : '−'}
                  {Math.abs(t.points)}
                  {t.type === 'green' ? '' : ` ${t.type}`}
                </span>
              </li>
            ))}
          </ul>
          {!limit && activity.length > PAGE && (
            <button type="button" className="emp-link emp-more" onClick={() => setExpanded((e) => !e)}>
              {expanded ? 'Show less' : `Show all (${activity.length})`}
            </button>
          )}
        </>
      )}
    </section>
  )
}

export default PointsActivity
