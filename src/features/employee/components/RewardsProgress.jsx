import { POINTS_RULES } from '../../../services/pointsService'
import ProgressBar from './ProgressBar'
import './employee.css'

// "Your progress": how far the employee is from the next reward + how points are earned.
function RewardsProgress({ data }) {
  const next = data?.nextReward
  return (
    <section className="emp-card" aria-label="Your progress">
      <div className="emp-card-head">
        <div>
          <h2>Your progress</h2>
          <p className="emp-card-sub">
            {next ? `Next milestone: ${next.name}` : 'You can redeem every reward in the catalog'}
          </p>
        </div>
      </div>

      {data && next && (
        <>
          <div className="emp-progress-meta">
            <span>
              <b>{data.balances.green}</b> / {next.pointsRequired} Green Points
            </span>
            <span className="emp-muted">{next.missing} to go</span>
          </div>
          <ProgressBar value={next.progress} label={`Progress toward ${next.name}`} />
        </>
      )}
      {data && !next && <p className="emp-green">Amazing work! Pick any reward below.</p>}

      {data && (
        <dl className="emp-facts">
          <div>
            <dt>Earned in total</dt>
            <dd>{data.earnedGreen}</dd>
          </div>
          <div>
            <dt>Spent on rewards</dt>
            <dd>{data.spentGreen}</dd>
          </div>
          <div>
            <dt>Earned this month</dt>
            <dd>+{data.earnedThisMonth}</dd>
          </div>
        </dl>
      )}

      <details className="emp-rules">
        <summary>How points work</summary>
        <ul>
          <li><span className="emp-dot emp-dot-green" /> Early check-in: +{POINTS_RULES.early.points} Green</li>
          <li><span className="emp-dot emp-dot-green" /> On-time check-in: +{POINTS_RULES.onTime.points} Green</li>
          <li><span className="emp-dot emp-dot-green" /> Every {POINTS_RULES.streak.every}-day streak: +{POINTS_RULES.streak.points} Green</li>
          <li><span className="emp-dot emp-dot-green" /> Perfect month: +{POINTS_RULES.perfectMonth.points} Green</li>
          <li><span className="emp-dot emp-dot-red" /> Late check-in: +{POINTS_RULES.late.points} Red</li>
          <li><span className="emp-dot emp-dot-black" /> Unexcused absence: +{POINTS_RULES.absent.points} Black</li>
        </ul>
      </details>
    </section>
  )
}

export default RewardsProgress
