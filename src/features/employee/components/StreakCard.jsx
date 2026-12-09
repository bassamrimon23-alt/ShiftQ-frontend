import { formatShortDate } from '../format'
import { POINTS_RULES } from '../../../services/pointsService'
import ProgressBar from './ProgressBar'
import './employee.css'

// Attendance streak: current / best, the last days as dots, and progress to the next bonus.
function StreakCard({ streak }) {
  const every = POINTS_RULES.streak.every
  const inCycle = streak ? streak.current % every : 0
  return (
    <section className="emp-card" aria-label="Attendance streak">
      <div className="emp-card-head">
        <div>
          <h2>Attendance streak</h2>
          <p className="emp-card-sub">Days in a row without being late or absent.</p>
        </div>
      </div>

      {streak && (
        <>
          <div className="emp-streak-numbers">
            <div>
              <div className="emp-streak-big">{streak.current}</div>
              <div className="emp-muted">Current streak</div>
            </div>
            <div>
              <div className="emp-streak-big emp-streak-best">{streak.best}</div>
              <div className="emp-muted">Best streak</div>
            </div>
          </div>

          {streak.days.length > 0 && (
            <ul className="emp-streak-days" aria-label="Last attendance days">
              {streak.days.map((d) => (
                <li
                  key={d.date}
                  className={d.ok ? 'is-ok' : 'is-miss'}
                  title={`${formatShortDate(d.date)} · ${d.ok ? 'kept the streak' : 'broke the streak'}`}
                >
                  <span aria-hidden="true">{d.ok ? '✓' : '✕'}</span>
                  <span className="emp-streak-date">{formatShortDate(d.date)}</span>
                </li>
              ))}
            </ul>
          )}

          <div className="emp-progress-meta">
            <span>
              Next bonus: +{POINTS_RULES.streak.points} Green at {streak.current - inCycle + every} days
            </span>
            <span className="emp-muted">
              {streak.nextBonusIn} {streak.nextBonusIn === 1 ? 'day' : 'days'} to go
            </span>
          </div>
          <ProgressBar value={(inCycle / every) * 100} label="Progress to the next streak bonus" tone="pink" />
        </>
      )}
    </section>
  )
}

export default StreakCard
