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
import * as backend from './attendanceBackendAdapter'
import { USE_BACKEND } from '../api/backend'

// VITE_USE_BACKEND=true -> the real backend (attendanceBackendAdapter.js), whatever VITE_ATTENDANCE_SOURCE says.
const impl = USE_BACKEND ? backend : import.meta.env.VITE_ATTENDANCE_SOURCE === 'local' ? local : api

export {
  AttendanceError,
  OFFICE,
  SHIFT,
  distanceMeters,
  getUpcomingShifts,
  toDateKey,
} from './attendanceMock'

// The backend still validates the QR and the device with fixed test values (AttendanceController, "Temporary").
export const DEMO_QR_TOKEN = USE_BACKEND ? 'TEST-QR-001' : local.DEMO_QR_TOKEN
export const getDeviceId = USE_BACKEND ? () => 'TEST-DEVICE-001' : local.getDeviceId

export const getToday = impl.getToday
export const getTodayOverview = impl.getTodayOverview // { today, shift }
export const getHistory = impl.getHistory
export const getSummary = impl.getSummary
export const checkIn = impl.checkIn
export const checkOut = impl.checkOut
export const resetDemoData = impl.resetDemoData
