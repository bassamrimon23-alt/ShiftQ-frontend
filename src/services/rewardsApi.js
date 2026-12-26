// Real backend calls for the Rewards catalog and reward requests (shift_iq).
//   GET  /api/rewards?companyId=            -> [ { rewardId, name, description, pointsRequired, isActive, createdAt } ]
//   GET  /api/employee-rewards/balance?employeeId=  -> { employeeId, totalPoints, spentPoints, availablePoints }
//   GET  /api/reward-requests?companyId=    -> [ { requestId, employeeId, employeeName, rewardId, rewardName, pointsRequired, status, requestedAt } ]
//   POST /api/employee-rewards/request      { employeeId, rewardId } -> 201 { requestId, status, requestedAt, ... }
// In the backend's "frontend integration mode" these endpoints answer 404 ENDPOINT_NOT_AVAILABLE;
// pointsService then falls back to the local demo catalog.

import client from '../api/client'
import { getCompanyId, getEmployeeId } from '../api/identity'

// Integration mode on the backend blocks these endpoints. The block happens before CORS headers are added,
// so the browser reports it as a network/CORS failure (no response at all) instead of a clean 404.
// The points calls already succeeded by now, so a no-response here means "not available", not "offline".
export const isUnavailable = (e) =>
  e?.code === 'ENDPOINT_NOT_AVAILABLE' || e?.code === 'NO_INTERNET' || e?.code === 'HTTP_404'

export async function fetchRewardsData() {
  const companyId = getCompanyId()
  const employeeId = await getEmployeeId()
  const [rewards, balance, all] = await Promise.all([
    client.get('/rewards', { params: { companyId } }).then((r) => r.data),
    client.get('/employee-rewards/balance', { params: { employeeId } }).then((r) => r.data),
    client.get('/reward-requests', { params: { companyId } }).then((r) => r.data),
  ])

  const active = rewards.filter((r) => r.isActive).sort((a, b) => a.pointsRequired - b.pointsRequired)
  return {
    available: balance.availablePoints,
    catalog: active
      .map((r, i) => ({
        id: r.rewardId,
        name: r.name,
        description: r.description,
        pointsRequired: r.pointsRequired,
        popular: i === 1 || i === active.length - 1, // the backend has no "popular" flag yet
      })),
    // The list endpoint returns the whole company, so we keep only this employee's requests.
    requests: all
      .filter((r) => r.employeeId === employeeId)
      .map((r) => ({
        id: r.requestId,
        rewardId: r.rewardId,
        name: r.rewardName,
        pointsRequired: r.pointsRequired,
        status: String(r.status).toLowerCase(),
        requestedAt: r.requestedAt,
      })),
  }
}

export async function createRewardRequest(rewardId) {
  const employeeId = await getEmployeeId()
  const { data } = await client.post('/employee-rewards/request', { employeeId, rewardId })
  return { id: data.requestId, rewardId: data.rewardId, status: String(data.status).toLowerCase(), requestedAt: data.requestedAt }
}
