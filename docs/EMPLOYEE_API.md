# ShiftIQ — Employee Experience APIs (Week 6)

Base URL: `https://localhost:7179/api` (`VITE_API_BASE_URL`). JSON camelCase.
All calls (except login) send `Authorization: Bearer <token>`.
Frontend switch: `VITE_USE_BACKEND=true` (see `.env.local.example`).

## 1. Auth
| API | Request | Response |
|---|---|---|
| `POST /Auth/login` | `{email, password}` | `{token, tokenType, expiresAt, user:{userId, fullName, email, companyId, roleId}}` |

Role is read from the JWT `role` claim; `companyId` from the JWT `companyId` claim. Failure: 401 `{message}`.

## 2. Dashboard / Attendance
| API | Used for | Request | Response |
|---|---|---|---|
| `GET /attendance/today` | employeeId + active shift assignment | – | `{employeeId, shiftAssignmentId, hasActiveShift}` |
| `POST /attendance/check-in` | Check-in | `{employeeId, shiftAssignmentId, latitude, longitude, accuracyMeters, qrToken, deviceId}` | `{message, distanceMeters, attendance}` |
| `POST /attendance/check-out` | Check-out | `{shiftAssignmentId}` | `{message, attendance}` |
| `GET /attendance/history` | History, "today" status, summary | – | `[{attendanceId, shiftAssignmentId, checkInAt, checkOutAt, checkInLatitude, checkInLongitude, status, gpsAccuracyM, verificationStatus}]` |
| `GET /ShiftAssignments/employee/{employeeId}?companyId=` | Shift data | – | `[{assignmentId, shiftId, effectiveFrom, effectiveTo}]` |
| `GET /Shifts/{shiftId}?companyId=` | Shift name/time | – | `{name, startTime, endTime, gracePeriodMinutes}` |

Check-in errors and how the screen shows them:
| Backend | Screen |
|---|---|
| 400 `LOW_ACCURACY` (+accuracyMeters, maxAllowedAccuracyMeters) | "GPS signal too weak (±80 m, need ±50 m)" |
| 400 `OUTSIDE_GEOFENCE` (+distanceMeters, allowedRadiusMeters) | "You are N m away, allowed M m" |
| 400 "Check-in is outside the scheduled shift." | outside shift time |
| 401 "Invalid QR token." / "Device is not trusted." | invalid QR / unknown device |
| 409 "Attendance already recorded…" | already checked in |
| 403 / 503 / network | forbidden / busy / no internet |

Check-out errors: 404 "No check-in record found.", 409 "Check-out already recorded.", 409 "Old attendance requires a correction request."

## 3. Points & Streaks
| API | Response |
|---|---|
| `GET /points/summary` | `{balances:{green,red,black}, earnedThisMonth, streak:{current,best}}` |
| `GET /points/streak` | `{current, best, bonusEvery, daysToNextBonus, recentDays:[{date,kept,status}]}` |
| `GET /points/transactions?page&pageSize&type` | `{items:[{id,date,type,pointsDelta,reason}], total}` |

## 4. Rewards
| API | Request | Response |
|---|---|---|
| `GET /rewards?companyId=` | – | `[{rewardId,name,description,pointsRequired,isActive,createdAt}]` |
| `GET /employee-rewards/balance?employeeId=` | – | `{employeeId,totalPoints,spentPoints,availablePoints}` |
| `POST /employee-rewards/request` | `{employeeId, rewardId}` | 201 `{message,requestId,status:"Pending",requestedAt,…}`; errors are plain strings (e.g. "Insufficient points balance.") |
| `GET /reward-requests?companyId=` | – | `[{requestId,employeeId,employeeName,rewardId,rewardName,pointsRequired,status,requestedAt}]` |

The screen shows balance = `availablePoints` − pending requests.

## 5. Gaps for the backend team
1. No "my shift" / branch endpoint (name, hours, branch lat/lng). Shift info uses the open Shifts endpoints, which are not authorized.
2. `attendance/history` has no `distanceMeters`.
3. `GET /reward-requests` returns the **whole company** (employee filtered on the frontend) and rewards endpoints take `employeeId`/`companyId` as query params without `[Authorize]` — should use the token. Need `GET /reward-requests/mine`.
4. No cancel-request endpoint (Cancel is hidden in backend mode).
5. Rewards, shifts and notifications are not in the `FrontendIntegration` whitelist (the frontend falls back to local demo data when it gets `ENDPOINT_NOT_AVAILABLE`).
6. QR token / device id are hard-coded (`TEST-QR-001`, `TEST-DEVICE-001`).
7. Rewards have no `isPopular` / `type` fields. Leave API is not connected (Annual leave on the dashboard stays demo data).

## Tested
Against a fake backend that mimics these exact responses (login → dashboard → check-in errors/success → check-out → history → points → rewards → redeem → fallback mode). **Not yet against the real backend.**
