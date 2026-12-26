import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth'
import { usePointsData } from './usePointsData'
import PointsActivity from './components/PointsActivity'
import PointsSummary, { PointsBreakdown } from './components/PointsSummary'
import RewardHighlights from './components/RewardHighlights'
import RewardRequests from './components/RewardRequests'
import RewardsCatalog from './components/RewardsCatalog'
import RewardsProgress from './components/RewardsProgress'
import StreakCard from './components/StreakCard'
import './components/employee.css'

// Employee Rewards screen.
//   Overview (Figma): Points balance / Earned this month / Next milestone, Most popular,
//                     Recent recognition, Points activity.
//   "Browse rewards": Green / Red / Black points, progress, streak, Rewards Catalog + requests.
function Rewards() {
  const { user } = useAuth()
  const { loading, error, data, redeem, cancel } = usePointsData(user.id)
  const [view, setView] = useState('overview')
  const browsing = view === 'browse'

  const toggle = () => {
    setView(browsing ? 'overview' : 'browse')
    window.scrollTo?.({ top: 0 })
  }

  return (
    <div className="emp-page">
      <div>
        <p className="emp-eyebrow emp-eyebrow-blue">Employee workspace</p>
        <h1 className="emp-title">Rewards</h1>
        <p className="emp-subtitle">Celebrate great work and redeem your points.</p>
      </div>
      <div className="emp-action-row">
        <button type="button" className="emp-btn-brand" onClick={toggle}>
          {browsing ? 'Back to overview' : 'Browse rewards'}
        </button>
      </div>

      {error && (
        <p className="emp-alert emp-alert-error" role="alert">
          Could not load your points. {error}
        </p>
      )}

      {!browsing && (
        <>
          <PointsSummary data={data} loading={loading} />
          {data && <RewardHighlights popular={data.popular} recognition={data.recognition} />}
          {data && <PointsActivity activity={data.activity} limit={3} />}
        </>
      )}

      {browsing && data && (
        <>
          <PointsBreakdown data={data} />
          <div className="emp-grid-2">
            <RewardsProgress data={data} />
            <StreakCard streak={data.streak} />
          </div>
          <RewardsCatalog rewards={data.rewards} balance={data.balances.green} onRedeem={redeem} />
          <RewardRequests requests={data.requests} onCancel={data.canCancel ? cancel : undefined} />
          <PointsActivity activity={data.activity} />
        </>
      )}
    </div>
  )
}

export default Rewards
