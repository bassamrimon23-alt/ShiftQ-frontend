// Who is logged in, as the backend sees them (real backend only).
//   companyId  -> inside the JWT ("companyId" claim)
//   employeeId -> GET /api/attendance/today (the login response does not include it)
import client from './client'
import { session } from './session'

export function jwtClaims(token = session.token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(payload))
  } catch {
    return {}
  }
}

export function getCompanyId() {
  const id = Number(jwtClaims().companyId)
  return Number.isFinite(id) && id > 0 ? id : null
}

// GET /api/attendance/today -> { employeeId, shiftAssignmentId, hasActiveShift }
export function fetchToday() {
  return client.get('/attendance/today').then((r) => r.data)
}

let employeeId = null
export async function getEmployeeId() {
  if (!employeeId) employeeId = (await fetchToday()).employeeId
  return employeeId
}

export function clearIdentity() {
  employeeId = null
}
