// Real backend calls for Points (shift_iq: PointsController).
//   GET /api/points/summary       -> { balances:{green,red,black}, earnedThisMonth, streak:{current,best} }
//   GET /api/points/streak        -> { current, best, bonusEvery, daysToNextBonus, recentDays:[{date,kept,status}] }
//   GET /api/points/transactions  -> { items:[{id,date,type,pointsDelta,reason}], total }
// All of them need the Bearer token (the axios client adds it).

import client from '../api/client'
import { toDateKey } from './attendanceService'

// The backend sends the raw reason text ("Check-in #12: On Time"), so we turn it into a friendly label.
export function friendlyReason(reason, type) {
  const r = String(reason || '')
  if (/^Check-in #\d+: On Time/i.test(r)) return 'On-time attendance'
  if (/^Check-in #\d+: Late/i.test(r)) return 'Late attendance'
  if (/^Check-in correction/i.test(r)) return 'Attendance correction'
  if (/^Missing checkout correction/i.test(r)) return 'Missing check-out refunded'
  if (/^Missing checkout/i.test(r)) return 'Missing check-out'
  if (/^Streak bonus/i.test(r)) return 'Attendance streak bonus'
  if (/^Reward redemption/i.test(r)) return r.replace(/^Reward redemption:\s*/i, 'Reward: ')
  if (type === 'black') return 'Unexcused absence'
  return r || 'Points update'
}

// kept = streak continues. Late / Absent break it. Day Off, Leave, Pending, No Shift are neutral.
function dayState(day) {
  if (day.kept) return 'ok'
  return ['Late', 'Absent'].includes(day.status) ? 'miss' : 'neutral'
}

export async function fetchPointsBase() {
  const [summary, streak, tx] = await Promise.all([
    client.get('/points/summary').then((r) => r.data),
    client.get('/points/streak').then((r) => r.data),
    client.get('/points/transactions', { params: { page: 1, pageSize: 100 } }).then((r) => r.data),
  ])

  const every = streak.bonusEvery || 5
  return {
    // Red and Black balances come as negative sums (penalties), the screen shows them as positive counts.
    earnedGreen: Math.max(0, summary.balances.green),
    red: Math.max(0, -summary.balances.red),
    black: Math.max(0, -summary.balances.black),
    earnedThisMonth: summary.earnedThisMonth,
    transactions: tx.items.map((t) => ({
      id: `tx-${t.id}`,
      date: toDateKey(new Date(t.date)),
      type: String(t.type || 'green').toLowerCase(), // redemptions have no colour: they spend green points
      points: t.pointsDelta,
      label: friendlyReason(t.reason, t.type),
    })),
    streak: {
      current: streak.current,
      best: streak.best,
      bonusEvery: every,
      nextBonusIn: streak.daysToNextBonus,
      days: streak.recentDays.map((d) => ({ date: d.date, state: dayState(d), status: d.status })),
    },
  }
}
