// Single entry point used by the employee screens.
//
// VITE_ATTENDANCE_SOURCE (see .env):
//   api   (default) -> the API layer in src/api (axios + Mock APIs, or the real Backend)
//   local           -> standalone mock in attendanceMock.js (no network layer)
//
// Constants and helpers come from attendanceMock.js in both modes. There is no API for the
// upcoming schedule yet, so getUpcomingShifts() is always the local demo schedule.

import * as local from './attendanceMock'
import * as api from './attendanceApiAdapter'
import { attendanceToday, delay } from './mock/data'

const impl = import.meta.env.VITE_ATTENDANCE_SOURCE === 'local' ? local : api

export {
  AttendanceError,
  DEMO_QR_TOKEN,
  OFFICE,
  SHIFT,
  getDeviceId,
  getUpcomingShifts,
  toDateKey,
} from './attendanceMock'

export const getToday = impl.getToday
export const getHistory = impl.getHistory
export const getSummary = impl.getSummary
export const checkIn = impl.checkIn
export const checkOut = impl.checkOut
export const resetDemoData = impl.resetDemoData

// HR screens (from main) use this object.
const now = () => new Date().toTimeString().slice(0, 5)

export const attendanceService = {
  getToday: () => delay(attendanceToday),
  getTodayByEmployee: (employeeId) =>
    delay(attendanceToday.find((a) => a.employeeId === Number(employeeId)) || null),
  checkIn: (employeeId) => {
    let rec = attendanceToday.find((a) => a.employeeId === Number(employeeId))
    if (!rec) {
      rec = { employeeId: Number(employeeId), status: 'present', checkIn: now(), checkOut: null }
      attendanceToday.push(rec)
    }
    return delay(rec)
  },
  checkOut: (employeeId) => {
    const rec = attendanceToday.find((a) => a.employeeId === Number(employeeId))
    if (rec) rec.checkOut = now()
    return delay(rec)
  },
}
