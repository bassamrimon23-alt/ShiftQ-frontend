import { useEffect, useState } from 'react'
import ProgressBar from './ProgressBar'
import './employee.css'

// Rewards Catalog: every reward with the points needed, the employee's progress and a Redeem button.
function RewardsCatalog({ rewards, balance, onRedeem }) {
  const [confirmId, setConfirmId] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const [message, setMessage] = useState(null) // { tone, text }

  useEffect(() => {
    if (!message) return undefined
    const id = setTimeout(() => setMessage(null), 7000)
    return () => clearTimeout(id)
  }, [message])

  const confirm = async (reward) => {
    setBusyId(reward.id)
    try {
      await onRedeem(reward.id)
      setMessage({
        tone: 'success',
        text: `Request sent: ${reward.name}. HR will review it and you'll get a notification.`,
      })
    } catch (err) {
      setMessage({ tone: 'error', text: err.message || 'Could not send the request. Please try again.' })
    }
    setBusyId(null)
    setConfirmId(null)
  }

  return (
    <section className="emp-card" aria-label="Rewards catalog">
      <div className="emp-card-head" id="rewards-catalog">
        <div>
          <h2>Rewards catalog</h2>
          <p className="emp-card-sub">Redeem your Green Points. Requests are reviewed by HR.</p>
        </div>
        <span className="emp-badge emp-badge-green">{balance} Green Points available</span>
      </div>

      {message && (
        <p
          className={`emp-alert ${message.tone === 'success' ? 'emp-alert-success' : 'emp-alert-error'}`}
          role={message.tone === 'success' ? 'status' : 'alert'}
        >
          {message.text}
        </p>
      )}

      <ul className="emp-catalog">
        {rewards.map((r) => (
          <li key={r.id} className={`emp-reward ${r.canRedeem ? 'is-ready' : ''}`}>
            <div className="emp-reward-top">
              <h3>{r.name}</h3>
              {r.type && <span className="emp-badge emp-badge-gray">{r.type}</span>}
            </div>
            <p className="emp-muted">{r.description}</p>
            <div className="emp-reward-cost">{r.pointsRequired} points</div>
            <ProgressBar value={r.progress} label={`Progress toward ${r.name}`} tone={r.canRedeem ? 'green' : 'brand'} />
            <div className="emp-reward-foot">
              {r.canRedeem ? (
                confirmId === r.id ? (
                  <div className="emp-row">
                    <button type="button" className="emp-btn-brand emp-btn-sm" onClick={() => confirm(r)} disabled={busyId === r.id}>
                      {busyId === r.id ? 'Sending...' : `Spend ${r.pointsRequired} points`}
                    </button>
                    <button type="button" className="btn" onClick={() => setConfirmId(null)} disabled={busyId === r.id}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button type="button" className="emp-btn-brand emp-btn-sm" onClick={() => setConfirmId(r.id)}>
                    Redeem
                  </button>
                )
              ) : (
                <span className="emp-muted emp-small">{r.missing} more points to unlock</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default RewardsCatalog
