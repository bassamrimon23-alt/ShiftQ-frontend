import StatCard from './StatCard'
import './employee.css'

const num = (n) => Number(n).toLocaleString('en-US')

// The Figma strip at the top of Rewards: Points balance / Earned this month / Next milestone.
function PointsSummary({ data, loading }) {
  const ready = !loading && data
  const next = data?.nextReward
  return (
    <div className="emp-grid-stats" aria-label="Points summary">
      <StatCard
        label="Points balance"
        value={ready ? num(data.balances.green) : '—'}
        caption="Ready to redeem"
        icon="◷"
        tone="blue"
      />
      <StatCard
        label="Earned this month"
        value={ready ? `+${num(data.earnedThisMonth)}` : '—'}
        caption="From attendance"
        icon="✓"
        tone="green"
      />
      <StatCard
        label="Next milestone"
        value={ready ? (next ? `${num(next.missing)} pts` : 'All unlocked') : '—'}
          caption={ready && next ? `${num(next.pointsRequired)} points` : ' '}
          icon="✧"
          tone="pink"
        />
    </div>
  )
}

export default PointsSummary

// Green / Red / Black points + streak (shown in the "Browse rewards" view).
export function PointsBreakdown({ data }) {
  const b = data.balances
  return (
    <div className="emp-grid-stats" aria-label="Green, Red and Black points">
      <StatCard label="Green Points" value={b.green} caption="Earned from good attendance" icon="●" tone="green" />
      <StatCard label="Red Points" value={b.red} caption="From late attendance" icon="●" tone="red" />
      <StatCard label="Black Points" value={b.black} caption="From unexcused absence" icon="●" tone="dark" />
      <StatCard
        label="Attendance streak"
        value={`${data.streak.current} ${data.streak.current === 1 ? 'day' : 'days'}`}
        caption={`Best: ${data.streak.best} days`}
        icon="✧"
        tone="pink"
      />
    </div>
  )
}
