import { formatShortDate } from '../format'
import './employee.css'

const STATUS = {
  pending: { label: 'Pending HR review', tone: 'amber' },
  approved: { label: 'Approved', tone: 'green' },
  rejected: { label: 'Rejected', tone: 'red' },
  fulfilled: { label: 'Fulfilled', tone: 'blue' },
  cancelled: { label: 'Cancelled', tone: 'gray' },
}

// "My reward requests" list with a cancel option while a request is still pending.
function RewardRequests({ requests, onCancel }) {
  return (
    <section className="emp-card" aria-label="My reward requests">
      <div className="emp-card-head">
        <h2>My reward requests</h2>
      </div>
      {requests.length === 0 ? (
        <p className="emp-muted">No requests yet. Redeem a reward from the catalog to see it here.</p>
      ) : (
        <ul className="emp-records">
          {requests.map((r) => {
            const s = STATUS[r.status] ?? STATUS.pending
            return (
              <li key={r.id} className="emp-record emp-record-split">
                <span className="emp-record-text">
                  {r.name} · {formatShortDate(r.requestedAt.slice(0, 10))} · {r.pointsRequired} pts
                </span>
                <span className="emp-row">
                  <span className={`emp-badge emp-badge-${s.tone}`}>{s.label}</span>
                  {onCancel && r.status === 'pending' && (
                    <button type="button" className="emp-link" onClick={() => onCancel(r.id)}>
                      Cancel
                    </button>
                  )}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RewardRequests
