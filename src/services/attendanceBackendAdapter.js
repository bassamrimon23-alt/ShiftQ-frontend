// Adapter for the REAL backend (shift_iq AttendanceController). Used when VITE_USE_BACKEND=true.
//
//   GET  /api/attendance/today       -> { employeeId, shiftAssignmentId, hasActiveShift }
//   GET  /api/attendance/history     -> [ { attendanceId, shiftAssignmentId, checkInAt, checkOutAt, status, ... } ]
//   POST /api/attendance/check-in    -> { message, distanceMeters, attendance }
//   POST /api/attendance/check-out   -> { message, attendance }
//
// The screens keep using the simple shape ({ date, status, checkInAt, checkOutAt, workedMinutes, ... }),
// so nothing in the screens changes between demo mode and the real backend.

import client from '../api/client'
import { fetchToday, getCompanyId } from '../api/identity'
import { AttendanceError, SHIFT, toDateKey } from './attendanceMock'

/* ---------- errors ---------- */

// Backend error -> the codes CheckPanel / gpsMessages.js already know.
function toAttendanceError(e) {
  if (e instanceof AttendanceError) return e
  const d = e?.details ?? {}
  const msg = e?.message ?? 'Something went wrong. Please try again.'
  const text = `${msg}`.toLowerCase()

  switch (e?.code) {
    case 'LOW_ACCURACY':
      return new AttendanceError('low_accuracy', msg, { accuracy: d.accuracyMeters, maxAccuracy: d.maxAllowedAccuracyMeters })
    case 'OUTSIDE_GEOFENCE':
      return new AttendanceError('outside_area', msg, {
        distanceM: d.distanceMeters != null ? Math.round(d.distanceMeters) : undefined,
        allowedRadiusM: d.allowedRadiusMeters,
      })
    case 'NO_INTERNET':
      return new AttendanceError('no_internet', msg)
    case 'TIMEOUT':
      return new AttendanceError('timeout', msg)
    case 'COMPANY_INACTIVE':
      return new AttendanceError('no_shift', msg)
    default:
  }

  if (e?.status === 401 && text.includes('qr')) return new AttendanceError('invalid_qr', msg)
  if (e?.status === 401 && text.includes('device')) return new AttendanceError('unknown_device', msg)
  if (e?.status === 409 && text.includes('already recorded')) return new AttendanceError('duplicate', msg)
  if (e?.status === 409 && text.includes('check-out already')) return new AttendanceError('already_checked_out', msg)
  if (e?.status === 409 && text.includes('old attendance')) return new AttendanceError('needs_correction', msg)
  if (e?.status === 404 && text.includes('no check-in')) return new AttendanceError('no_active_checkin', msg)
  if (e?.status === 400 && text.includes('outside the scheduled shift')) return new AttendanceError('outside_shift', msg)
  if (e?.status === 403) return new AttendanceError('forbidden', msg)
  if (e?.status === 503) return new AttendanceError('busy', msg)
  return new AttendanceError(e?.code ?? 'unknown', msg)
}

/* ---------- mapping ---------- */

// The backend has no break length, so that one value stays local.
let currentShift = SHIFT
const shiftCache = {}

const STATUS = { 'on time': 'on_time', late: 'late' }

function mapRecord(r, distanceM = null) {
  const checkInAt = r.checkInAt ?? null
  const checkOutAt = r.checkOutAt ?? null
  const date = checkInAt ? toDateKey(new Date(checkInAt)) : ''

  // A past day with a check-in but no check-out is a missing check-out.
  let status = STATUS[String(r.status).toLowerCase()] ?? 'on_time'
  if (checkInAt && !checkOutAt && date < toDateKey(new Date())) status = 'missing_checkout'

  let earlyExit = false
  if (checkOutAt) {
    const out = new Date(checkOutAt)
    const [h, m] = currentShift.end.split(':').map(Number)
    const end = new Date(out)
    end.setHours(h, m, 0, 0)
    earlyExit = out < end
  }

  return {
    id: r.attendanceId,
    date,
    status,
    checkInAt,
    checkOutAt,
    workedMinutes: checkInAt && checkOutAt ? Math.round((new Date(checkOutAt) - new Date(checkInAt)) / 60000) : 0,
    earlyExit,
    distanceM,
  }
}

const fetchHistoryRaw = () => client.get('/attendance/history').then((r) => r.data)

// There is no "my shift" endpoint yet, so we try the shift endpoints and fall back to the demo shift
// (those two are open endpoints; they are not available in the backend's integration mode).
async function loadShift(employeeId, assignmentId) {
  if (shiftCache[assignmentId]) return shiftCache[assignmentId]
  try {
    const companyId = getCompanyId()
    const assignments = await client.get(`/ShiftAssignments/employee/${employeeId}`, { params: { companyId } }).then((r) => r.data)
    const a = assignments.find((x) => x.assignmentId === assignmentId) ?? assignments[0]
    const s = await client.get(`/Shifts/${a.shiftId}`, { params: { companyId } }).then((r) => r.data)
    shiftCache[assignmentId] = {
      name: s.name,
      start: String(s.startTime).slice(0, 5),
      end: String(s.endTime).slice(0, 5),
      breakMinutes: SHIFT.breakMinutes,
      graceMinutes: s.gracePeriodMinutes ?? SHIFT.graceMinutes,
    }
    return shiftCache[assignmentId]
  } catch {
    return null
  }
}

/* ---------- API used by the screens ---------- */

export async function getTodayOverview() {
  const [t, raw] = await Promise.all([fetchToday(), fetchHistoryRaw()])
  if (t.hasActiveShift) {
    const shift = await loadShift(t.employeeId, t.shiftAssignmentId)
    if (shift) currentShift = shift
  }
  const todayKey = toDateKey(new Date())
  const record = raw.map((r) => mapRecord(r)).find((r) => r.date === todayKey) ?? null
  return { today: record, shift: currentShift }
}

export async function getToday(userId) {
  return (await getTodayOverview(userId)).today
}

export async function getHistory(userId, { month = '', status = '' } = {}) {
  const raw = await fetchHistoryRaw()
  return raw
    .map((r) => mapRecord(r))
    .filter((r) => (!month || r.date.startsWith(month)) && (!status || r.status === status))
    .sort((a, b) => (a.date < b.date ? 1 : -1))
}

export async function getSummary(userId, month = toDateKey(new Date()).slice(0, 7)) {
  const rows = (await getHistory(userId)).filter((r) => r.date.startsWith(month))
  const count = (...statuses) => rows.filter((r) => statuses.includes(r.status)).length
  return {
    month,
    present: count('early', 'on_time', 'late', 'missing_checkout'),
    late: count('late'),
    missingCheckout: count('missing_checkout'),
    absent: count('absent'),
    onLeave: count('on_leave'),
    workedMinutes: rows.reduce((sum, r) => sum + (r.workedMinutes || 0), 0),
  }
}

export async function checkIn(userId, { deviceId, latitude, longitude, accuracy, qrToken }) {
  try {
    const t = await fetchToday()
    if (!t.hasActiveShift) throw new AttendanceError('no_shift', 'You have no active shift right now.')
    const { data } = await client.post('/attendance/check-in', {
      employeeId: t.employeeId,
      shiftAssignmentId: t.shiftAssignmentId,
      latitude,
      longitude,
      accuracyMeters: Math.max(0.1, accuracy ?? 0.1),
      qrToken,
      deviceId,
    })
    return mapRecord(data.attendance, data.distanceMeters != null ? Math.round(data.distanceMeters) : null)
  } catch (e) {
    throw toAttendanceError(e)
  }
}

export async function checkOut() {
  try {
    // Check out of the open attendance (it may belong to a shift that already ended), else today's shift.
    const [t, raw] = await Promise.all([fetchToday(), fetchHistoryRaw()])
    const open = raw.find((r) => !r.checkOutAt)
    const shiftAssignmentId = open?.shiftAssignmentId ?? t.shiftAssignmentId
    if (!shiftAssignmentId) throw new AttendanceError('no_active_checkin', 'No check-in found.')
    const { data } = await client.post('/attendance/check-out', { shiftAssignmentId })
    return mapRecord(data.attendance)
  } catch (e) {
    throw toAttendanceError(e)
  }
}

export async function resetDemoData() {
  // nothing to reset: the data lives in the backend database
}
