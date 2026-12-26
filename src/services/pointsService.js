// Points & Rewards service for the employee screens.
//
// Where the numbers come from:
//   VITE_USE_BACKEND=true  -> the real backend (GET /points/summary, /points/streak, /points/transactions)
//   otherwise              -> computed here from the attendance history (demo mode, same rules as the backend)
// The Rewards catalog and reward requests use the backend too (rewardsApi.js); if those endpoints are not
// available (integration mode) or in demo mode they stay local (localStorage).
//
//   Green points -> good behaviour (on-time days, attendance streak bonus)
//   Red points   -> late attendance / missing check-out
//   Black points -> unexcused absence
// Only Green points can be spent on rewards. Reward requests are reviewed by HR in the real system.

import { USE_BACKEND } from '../api/backend'
import { getHistory, toDateKey } from './attendanceService'
import { fetchPointsBase } from './pointsApi'
import { createRewardRequest, fetchRewardsData, isUnavailable } from './rewardsApi'

// Same numbers as the backend (AttendancePointsService / AttendanceStreakService).
export const POINTS_RULES = {
  onTime: { type: 'green', points: 10, label: 'On-time attendance' },
  late: { type: 'red', points: -5, label: 'Late attendance' },
  missingCheckout: { type: 'red', points: -5, label: 'Missing check-out' },
  absent: { type: 'black', points: -10, label: 'Unexcused absence' },
  streak: { type: 'green', points: 20, label: 'Attendance streak bonus', every: 5 },
}

// Reward types follow the spec: Cash / Bonus / Extra leave hours / Gift / Other.
export const REWARDS = [
  { id: 'rw-coffee', name: 'Coffee voucher', type: 'Gift', description: 'A free coffee at the office cafe.', pointsRequired: 50 },
  { id: 'rw-gift', name: 'Gift card', type: 'Gift', description: 'A 500 EGP shopping gift card.', pointsRequired: 100, popular: true },
  { id: 'rw-hours', name: '2 extra leave hours', type: 'Extra leave hours', description: 'Take two hours off, no questions asked.', pointsRequired: 150 },
  { id: 'rw-bonus', name: 'Cash bonus', type: 'Cash', description: 'A 1,000 EGP bonus added to your next salary.', pointsRequired: 250 },
  { id: 'rw-dayoff', name: 'Extra day off', type: 'Extra leave hours', description: 'One extra paid day off.', pointsRequired: 400, popular: true },
]

export class PointsError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

const requestsKey = (userId) => `shiftiq.rewardRequests.${userId}`

function readRequests(userId) {
  try {
    return JSON.parse(localStorage.getItem(requestsKey(userId))) || []
  } catch {
    return []
  }
}

function writeRequests(userId, list) {
  try {
    localStorage.setItem(requestsKey(userId), JSON.stringify(list))
  } catch {
    // storage blocked: requests just won't persist
  }
}

const tx = (date, rule, extra = {}) => ({
  id: `${date}-${extra.key ?? rule.label}`,
  date,
  type: rule.type,
  points: rule.points,
  label: rule.label,
  ...extra,
})

// Turns attendance records into points transactions + streak (demo mode). Pure function (easy to test).
export function computePoints(history, today = toDateKey(new Date())) {
  const rows = [...history].sort((a, b) => (a.date < b.date ? -1 : 1))
  const transactions = []
  let streak = 0
  let best = 0
  let lastDay = null

  for (const r of rows) {
    lastDay = r.date
    if (r.status === 'early' || r.status === 'on_time') transactions.push(tx(r.date, POINTS_RULES.onTime))
    else if (r.status === 'missing_checkout') {
      transactions.push(tx(r.date, POINTS_RULES.onTime))
      transactions.push(tx(r.date, POINTS_RULES.missingCheckout))
    } else if (r.status === 'late') transactions.push(tx(r.date, POINTS_RULES.late))
    else if (r.status === 'absent') transactions.push(tx(r.date, POINTS_RULES.absent))

    // A streak = days in a row without being late or absent. Leave days neither add nor break it.
    if (['early', 'on_time', 'missing_checkout'].includes(r.status)) {
      streak += 1
      best = Math.max(best, streak)
      if (streak % POINTS_RULES.streak.every === 0) {
        transactions.push(tx(r.date, POINTS_RULES.streak, { key: `streak-${streak}`, label: `${streak}-day attendance streak` }))
      }
    } else if (r.status === 'late' || r.status === 'absent') {
      streak = 0
    }
  }

  transactions.sort((a, b) => (a.date < b.date ? 1 : -1))

  const sum = (type) => transactions.filter((t) => t.type === type).reduce((s, t) => s + t.points, 0)
  const thisMonth = today.slice(0, 7)
  const earnedThisMonth = transactions
    .filter((t) => t.type === 'green' && t.date.startsWith(thisMonth))
    .reduce((s, t) => s + t.points, 0)

  const every = POINTS_RULES.streak.every
  return {
    transactions,
    earnedGreen: sum('green'),
    // Red / Black are penalties: the screen shows them as positive counts.
    red: Math.max(0, -sum('red')),
    black: Math.max(0, -sum('black')),
    earnedThisMonth,
    streak: { current: streak, best, bonusEvery: every, nextBonusIn: every - (streak % every), lastDay },
  }
}

// Last `count` attendance days as dots for the streak card.
function recentDays(history, count = 7) {
  return [...history]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count)
    .reverse()
    .map((r) => ({
      date: r.date,
      status: r.status,
      state: ['early', 'on_time', 'missing_checkout'].includes(r.status)
        ? 'ok'
        : ['late', 'absent'].includes(r.status)
          ? 'miss'
          : 'neutral',
    }))
}

async function loadBase(userId) {
  if (USE_BACKEND) return fetchPointsBase()
  const history = await getHistory(userId)
  const base = computePoints(history)
  return { ...base, streak: { ...base.streak, days: recentDays(history) } }
}

// Real catalog + requests when the backend has them; null = use the local demo catalog.
async function loadRemoteRewards() {
  if (!USE_BACKEND) return null
  try {
    return await fetchRewardsData()
  } catch (e) {
    if (isUnavailable(e)) return null
    throw e
  }
}

const sumPoints = (list) => list.reduce((s, r) => s + r.pointsRequired, 0)

export async function getPointsOverview(userId) {
  const base = await loadBase(userId)
  const remote = await loadRemoteRewards()

  let catalog, requests, green, spentGreen, spendTx, canCancel
  if (remote) {
    // Real backend. "Points balance" = the backend's availablePoints (earned minus penalties and redeemed),
    // minus requests that are still pending, because the backend only deducts when HR approves.
    catalog = remote.catalog
    requests = remote.requests
    green = remote.available - sumPoints(requests.filter((r) => r.status === 'pending'))
    spentGreen = sumPoints(requests.filter((r) => !['rejected', 'cancelled'].includes(r.status)))
    spendTx = [] // approved requests already appear in the backend transactions
    canCancel = false // there is no cancel endpoint yet
  } else {
    catalog = REWARDS
    requests = readRequests(userId).sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1))
    const active = requests.filter((r) => r.status !== 'rejected' && r.status !== 'cancelled')
    spentGreen = sumPoints(active)
    green = base.earnedGreen - spentGreen
    // Spending also shows up in the activity list (negative), like the Figma "Coffee voucher · −250".
    spendTx = active.map((r) => ({
      id: `spend-${r.id}`,
      date: r.requestedAt.slice(0, 10),
      type: 'green',
      points: -r.pointsRequired,
      label: r.name,
    }))
    canCancel = true
  }

  const nextReward = catalog.find((r) => r.pointsRequired > green) ?? null
  const activity = [...base.transactions, ...spendTx].sort((a, b) => (a.date < b.date ? 1 : -1))

  return {
    balances: { green, red: base.red, black: base.black },
    earnedGreen: base.earnedGreen,
    spentGreen,
    earnedThisMonth: base.earnedThisMonth,
    streak: base.streak,
    rewards: catalog.map((r) => ({
      ...r,
      canRedeem: green >= r.pointsRequired,
      progress: Math.min(100, Math.round((Math.max(green, 0) / r.pointsRequired) * 100)),
      missing: Math.max(0, r.pointsRequired - green),
    })),
    nextReward: nextReward && {
      ...nextReward,
      missing: nextReward.pointsRequired - green,
      progress: Math.round((Math.max(green, 0) / nextReward.pointsRequired) * 100),
    },
    popular: catalog.filter((r) => r.popular),
    // Recent recognition: the latest points the employee earned (Figma "Recent recognition").
    recognition: base.transactions.filter((t) => t.type === 'green' && t.points > 0).slice(0, 3),
    requests,
    canCancel,
    activity,
  }
}

export async function requestReward(userId, rewardId) {
  const overview = await getPointsOverview(userId)
  const reward = overview.rewards.find((r) => r.id === rewardId)
  if (!reward) throw new PointsError('not_found', 'This reward is no longer available.')
  if (overview.balances.green < reward.pointsRequired) {
    throw new PointsError(
      'not_enough_points',
      `You need ${reward.pointsRequired - overview.balances.green} more points for this reward.`
    )
  }

  // Real backend first (POST /employee-rewards/request); demo/local when it is not available.
  if (USE_BACKEND && overview.canCancel === false) {
    try {
      return await createRewardRequest(rewardId)
    } catch (e) {
      throw new PointsError(e.code ?? 'request_failed', e.message || 'Could not send the request. Please try again.')
    }
  }

  const request = {
    id: `rr-${Date.now()}`,
    rewardId: reward.id,
    name: reward.name,
    type: reward.type,
    pointsRequired: reward.pointsRequired,
    status: 'pending', // HR reviews it in the real system
    requestedAt: new Date().toISOString(),
  }
  writeRequests(userId, [request, ...readRequests(userId)])
  return request
}

export async function cancelRewardRequest(userId, requestId) {
  const list = readRequests(userId)
  const target = list.find((r) => r.id === requestId)
  if (!target || target.status !== 'pending') {
    throw new PointsError('not_pending', 'Only pending requests can be cancelled.')
  }
  writeRequests(userId, list.map((r) => (r.id === requestId ? { ...r, status: 'cancelled' } : r)))
}

// Demo helper (same idea as resetDemoData in attendance).
export function resetRewardRequests(userId) {
  writeRequests(userId, [])
}
