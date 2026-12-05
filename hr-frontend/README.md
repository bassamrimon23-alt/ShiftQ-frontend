# Smart Workforce — API Integration Layer + Mock APIs

React + JavaScript (Vite). فيه: Login + Attendance (Check-in / Check-out) شغالين على Mock APIs.

## التشغيل
```bash
npm install
npm run dev
```
افتح الرابط اللي بيظهر (غالبًا http://localhost:5173).

**حسابات التجربة** (الباسورد: `123456`):
- `employee@test.com` — موظف
- `hr@test.com` — HR
- `disabled@test.com` — بيجرّب خطأ "Account disabled"

**لتجربة الأخطاء في Check-in:** اكتب في خانة الـ QR الكلمة `EXPIRED` أو `INVALID`.

## إزاي نحوّل من Mock لـ Backend الحقيقي؟
في ملف `.env`:
```
VITE_USE_MOCK=false
VITE_API_BASE_URL=https://رابط-الباك
```
ومفيش أي تعديل تاني في الصفحات. (السطر المسؤول: `src/api/client.js` ← `if (USE_MOCK)`).

## هيكل المشروع
```
src/
  api/
    client.js            Axios + interceptors (token, refresh تلقائي، توحيد الأخطاء)
    errors.js            AppError + رسائل الأخطاء لكل code
    session.js           الـ access token (في الـ memory فقط)
    authService.js       login / refresh / logout
    attendanceService.js getToday / verifyDevice / validateLocation / validateQr / checkIn / checkOut / getHistory
    mock/                mockAdapter.js (الـ endpoints الوهمية) + mockDb.js (داتا في localStorage)
  stores/authStore.js    حالة الـ Authentication (Zustand)
  pages/                 LoginPage / DashboardPage / CheckInPage (للـ in و الـ out)
  components/            ProtectedRoute / ErrorBanner / ErrorBoundary
  utils/                 device (deviceId) / geolocation (GPS)
```

## الـ Contract المقترح (للاتفاق مع الباك)
**الرد الناجح:** الداتا مباشرة (من غير غلاف).
**الرد الفاشل:** HTTP status + body بالشكل ده:
```json
{ "code": "QR_EXPIRED", "message": "...", "fieldErrors": { "email": "..." } }
```
المهم الـ `code`، لأن الواجهة بتعرض رسالة مناسبة لكل code (اتفقوا على القائمة).

| Endpoint | Request | Response |
|---|---|---|
| POST /auth/login | email, password | user, accessToken, deviceTrusted |
| POST /auth/refresh | (cookie) | user, accessToken, deviceTrusted |
| POST /auth/logout | — | 204 |
| GET /attendance/today | — | shift, record (أو null) |
| POST /attendance/verify-device | deviceId | trusted |
| POST /attendance/validate-location | lat, lng, accuracy | insideGeofence, distance |
| POST /attendance/validate-qr | qrToken | valid |
| POST /attendance/check-in | deviceId, location, qrToken | AttendanceRecord |
| POST /attendance/check-out | deviceId, location, qrToken | AttendanceRecord |
| GET /attendance/history | from, to, page | items, page, pageSize, total |

**Error codes المستخدمة:** `INVALID_CREDENTIALS` `ACCOUNT_DISABLED` `SUBSCRIPTION_SUSPENDED` `TOKEN_EXPIRED` `SESSION_EXPIRED` `DEVICE_UNKNOWN` `LOW_ACCURACY` `OUTSIDE_GEOFENCE` `QR_EXPIRED` `QR_INVALID` `DUPLICATE_CHECKIN` `CHECKOUT_WITHOUT_CHECKIN` `NO_SHIFT` `VALIDATION_ERROR`

لو الباك سمّى حاجة مختلفة: عدّل في `src/api/errors.js` والـ service المعني فقط.

## لسه ناقص (مش في التاسك ده)
- سكانر الـ QR بالكاميرا (دلوقتي input نصي).
- خطوة الـ Passkey / Biometric.
- باقي الـ features: Leave, Correction, Points, Notifications, ...
- الـ Types كـ JSDoc أو TypeScript (التيم مختار JavaScript، فممكن نضيف JSDoc typedefs لو عايزين).
