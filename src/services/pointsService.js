// Points & Rewards (mock) service for the employee screens.
//
// There is no Points API yet, so everything here is computed from the employee's attendance
// history (the same data the Attendance screens use) and kept in the browser:
//   Green points  -> good behaviour (early / on-time days, attendance streaks, perfect month)
//   Red points    -> late attendance
//   Black points  -> unexcused absence
// Only Green points can be spent on rewards. Reward requests are stored in localStorage and
// are reviewed by HR in the real system (status: pending -> approved / rejected).
//
// When Armia's Points API is ready, only this file changes: keep the same exported functions.

import { getHistory, toDateKey } from './attendanceService'

export const POINTS_RULES = {
  early: { type: 'green', points: 3, label: 'Early attendance' },
  onTime: { type: 'green', points: 1, label: 'On-time attendance' },
  streak: { type: 'green', points: 5, label: 'Attendance streak bonus', every: 5 },
  perfectMonth: { type: 'green', points: 20, label: 'Perfect attendance', minDays: 10 },
  late: { type: 'red', points: 2, label: 'Late attendance' },
  absent: { type: 'black', points: 5, label: 'Unexcused absence' },
}

// Reward types follow the spec: Cash / Bonus / Extra leave hours / Gift / Other.
export const REWARDS = [
  { id: 'rw-coffee', name: 'Coffee voucher', type: 'Gift', description: 'A free coffee at the office cafe.', pointsRequired: 15 },
  { id: 'rw-gift', name: 'Gift card', type: 'Gift', description: 'A 500 EGP shopping gift card.', pointsRequired: 30, popular: true },
  { id: 'rw-hours', name: '2 extra leave hours', type: 'Extra leave hours', description: 'Take two hours off, no questions asked.', pointsRequired: 45 },
  { id: 'rw-bonus', name: 'Cash bonus', type: 'Cash', description: 'A 1,000 EGP bonus added to your next salary.', pointsRequired: 70 },
  { id: 'rw-dayoff', name: 'Extra day off', type: 'Extra leave hours', description: 'One extra paid day off.', pointsRequired: 100, popular: true },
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

// Turns attendance records into points transactions + streaks. Pure function (easy to test).
export function computePoints(history, today = toDateKey(new Date())) {
  const rows = [...history].sort((a, b) => (a.date < b.date ? -1 : 1))
  const transactions = []
  let streak = 0
  let best = 0
  let lastDay = null

  for (const r of rows) {
    lastDay = r.date
    if (r.status === 'early') transactions.push(tx(r.date, POINTS_RULES.early))
    else if (r.status === 'on_time') transactions.push(tx(r.date, POINTS_RULES.onTime))
    else if (r.status === 'late') transactions.push(tx(r.date, POINTS_RULES.late))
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

  // Perfect attendance: a finished month with enough days and no late / absent / missing check-out.
  const byMonth = {}
  rows.forEach((r) => {
    ;(byMonth[r.date.slice(0, 7)] ||= []).push(r)
  })
  Object.entries(byMonth).forEach(([month, list]) => {
    const finished = month < today.slice(0, 7)
    const clean = list.every((r) => ['early', 'on_time', 'on_leave'].includes(r.status))
    if (finished && clean && list.length >= POINTS_RULES.perfectMonth.minDays) {
      transactions.push(tx(`${month}-28`, POINTS_RULES.perfectMonth, { key: `perfect-${month}` }))
    }
  })

  transactions.sort((a, b) => (a.date < b.date ? 1 : -1))

  const sum = (type) => transactions.filter((t) => t.type === type).reduce((s, t) => s + t.points, 0)
  const thisMonth = today.slice(0, 7)
  const earnedThisMonth = transactions
    .filter((t) => t.type === 'green' && t.date.startsWith(thisMonth))
    .reduce((s, t) => s + t.points, 0)

  // Streak shown in the UI: still alive only if the last record kept it going.
  const nextBonusIn = POINTS_RULES.streak.every - (streak % POINTS_RULES.streak.every)
  return {
    transactions,
    earnedGreen: sum('green'),
    red: sum('red'),
    black: sum('black'),
    earnedThisMonth,
    streak: { current: streak, best, nextBonusIn, lastDay },
  }
}

// Last `count` attendance days as dots for the streak card.
function recentDays(history, count = 10) {
  return [...history]
    .sort((a, b) => (a.date < b.date ? 1 : -1))
    .slice(0, count)
    .reverse()
    .map((r) => ({
      date: r.date,
      ok: ['early', 'on_time', 'missing_checkout'].includes(r.status),
      status: r.status,
    }))
}

export async function getPointsOverview(userId) {
  const history = await getHistory(userId)
  const base = computePoints(history)
  const requests = readRequests(userId).sort((a, b) => (a.requestedAt < b.requestedAt ? 1 : -1))
  const spent = requests.filter((r) => r.status !== 'rejected' && r.status !== 'cancelled').reduce((s, r) => s + r.pointsRequired, 0)
  const green = base.earnedGreen - spent

  const nextReward = REWARDS.find((r) => r.pointsRequired > green) ?? null

  // Spending also shows up in the activity list (negative), like the Figma "Coffee voucher · −250".
  const spendTx = requests
    .filter((r) => r.status !== 'rejected' && r.status !== 'cancelled')
    .map((r) => ({
      id: `spend-${r.id}`,
      date: r.requestedAt.slice(0, 10),
      type: 'green',
      points: -r.pointsRequired,
      label: r.name,
    }))
  const activity = [...base.transactions, ...spendTx].sort((a, b) => (a.date < b.date ? 1 : -1))

  return {
    balances: { green, red: base.red, black: base.black },
    earnedGreen: base.earnedGreen,
    spentGreen: spent,
    earnedThisMonth: base.earnedThisMonth,
    streak: { ...base.streak, days: recentDays(history) },
    rewards: REWARDS.map((r) => ({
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
    popular: REWARDS.filter((r) => r.popular),
    // Recent recognition: the latest points the employee earned (Figma "Recent recognition").
    recognition: base.transactions.filter((t) => t.type === 'green').slice(0, 3),
    requests,
    activity,
  }
}

export async function requestReward(userId, rewardId) {
  const reward = REWARDS.find((r) => r.id === rewardId)
  if (!reward) throw new PointsError('not_found', 'This reward is no longer available.')
  const overview = await getPointsOverview(userId)
  if (overview.balances.green < reward.pointsRequired) {
    throw new PointsError(
      'not_enough_points',
      `You need ${reward.pointsRequired - overview.balances.green} more Green Points for this reward.`
    )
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
