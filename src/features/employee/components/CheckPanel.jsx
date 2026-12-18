import { useEffect, useRef, useState } from 'react'
import {
  checkIn,
  checkOut,
  DEMO_QR_TOKEN,
  distanceMeters,
  getDeviceId,
  OFFICE,
} from '../../../services/attendanceService'
import { USE_BACKEND } from '../../../api/backend'
import { formatClock, formatDistance } from '../format'
import { GPS_UNSUPPORTED, geolocationError, lowAccuracy, NO_INTERNET, submitError } from './gpsMessages'
import { statusLabel } from './statusMeta'
import './employee.css'

// Demo location = the office. With the real backend set the branch coordinates in .env.local
// (VITE_DEMO_LAT / VITE_DEMO_LNG) so "Use office location" is inside the branch geofence.
// 0 is a valid coordinate (the branch in the test DB is 0,0), so only fall back when the variable is missing/not a number.
const envNum = (v, fallback) => (v !== undefined && v !== '' && Number.isFinite(Number(v)) ? Number(v) : fallback)
const DEMO_LAT = envNum(import.meta.env.VITE_DEMO_LAT, OFFICE.latitude)
const DEMO_LNG = envNum(import.meta.env.VITE_DEMO_LNG, OFFICE.longitude)

// Check-in / check-out dialog: location + QR are verified by the (mock) Verification Service.
function CheckPanel({ userId, action, onClose, onSuccess }) {
  const [location, setLocation] = useState(null)
  const [locating, setLocating] = useState(false)
  const [qrToken, setQrToken] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null) // { title, hint, retry, retryWith }
  const dialogRef = useRef(null)

  const actionLabel = action === 'check-in' ? 'Check in' : 'Check out'

  // Distance from the office, once we have an accepted location.
  // With the real backend the SERVER checks the geofence (it knows the branch location) and answers with
  // the distance, so we only check it here in demo mode.
  const distanceM =
    location && !USE_BACKEND
      ? Math.round(distanceMeters(location.latitude, location.longitude, OFFICE.latitude, OFFICE.longitude))
      : null
  const inside = USE_BACKEND ? location != null : distanceM != null && distanceM <= OFFICE.radiusM

  useEffect(() => {
    dialogRef.current?.focus()
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // A reading is accepted only if the GPS accuracy is good enough ("Location accuracy is low. Please retry.").
  const acceptReading = (reading) => {
    if (!USE_BACKEND && reading.accuracy > OFFICE.maxAccuracyM) {
      setLocation(null)
      setError({ ...lowAccuracy(reading.accuracy), retryWith: 'detect' })
      return
    }
    setLocation(reading)
  }

  const detectLocation = () => {
    setError(null)
    setLocation(null)
    if (!navigator.geolocation) {
      setError(GPS_UNSUPPORTED)
      return
    }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false)
        acceptReading({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: Math.round(pos.coords.accuracy),
          source: 'gps',
        })
      },
      (err) => {
        setLocating(false)
        setError({ ...geolocationError(err), retryWith: 'detect' })
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }

  const useDemoLocation = () => {
    setError(null)
    setLocation({
      latitude: DEMO_LAT + 0.0002,
      longitude: DEMO_LNG + 0.0002,
      accuracy: 15,
      source: 'demo',
    })
  }

  const submit = async (event) => {
    event?.preventDefault()
    setError(null)
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      setError({ ...NO_INTERNET, retryWith: 'submit' })
      return
    }
    setBusy(true)
    try {
      const run = action === 'check-in' ? checkIn : checkOut
      const record = await run(userId, {
        deviceId: getDeviceId(),
        latitude: location?.latitude,
        longitude: location?.longitude,
        accuracy: location?.accuracy,
        qrToken,
      })
      const dist = record.distanceM ?? distanceM
      const near = dist != null ? `${formatDistance(dist)} from ${USE_BACKEND ? 'your workplace' : OFFICE.name}` : 'location verified'
      await onSuccess(
        action === 'check-in'
          ? `Checked in at ${formatClock(record.checkInAt)} · ${statusLabel(record.status)} · ${near}.`
          : `Checked out at ${formatClock(record.checkOutAt)} · ${near}. See you tomorrow!`
      )
    } catch (err) {
      const message = submitError(err, distanceM)
      setError({ ...message, retryWith: message.retry ? 'submit' : null })
      setBusy(false)
    }
  }

  const retry = () => (error?.retryWith === 'detect' ? detectLocation() : submit())

  return (
    <div className="emp-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        className="emp-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="emp-dialog-title"
        tabIndex={-1}
        ref={dialogRef}
      >
        <div className="emp-card-head">
          <h2 id="emp-dialog-title">{actionLabel}</h2>
          <button type="button" className="btn emp-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className="emp-form" onSubmit={submit}>
          <div className="emp-step">
            <div className="emp-step-title">
              <span className="emp-step-num">1</span> Location
              {inside && <span className="emp-ok">✓</span>}
            </div>
            <div className="emp-row">
              <button type="button" className="btn" onClick={detectLocation} disabled={locating || busy}>
                {locating ? 'Detecting...' : 'Detect my location'}
              </button>
              <button type="button" className="btn" onClick={useDemoLocation} disabled={busy}>
                Use office location (demo)
              </button>
            </div>
            {location && (
              <p className={`emp-alert ${inside ? 'emp-alert-success' : 'emp-alert-warn'}`} role="status">
                {inside
                  ? USE_BACKEND
                    ? 'Location ready · the server will verify the distance'
                    : `Location ready · ${formatDistance(distanceM)} from ${OFFICE.name}`
                  : `You are ${formatDistance(distanceM)} from ${OFFICE.name}. Move within ${OFFICE.radiusM} m to ${action === 'check-in' ? 'check in' : 'check out'}.`}
                <span className="emp-alert-meta">
                  {location.source === 'demo' ? 'Demo location' : 'GPS'} · accuracy ±{location.accuracy} m
                </span>
              </p>
            )}
          </div>

          <div className="emp-step">
            <div className="emp-step-title">
              <span className="emp-step-num">2</span> QR code
              {qrToken && <span className="emp-ok">✓</span>}
            </div>
            <div className="emp-row">
              <input
                className="input emp-grow"
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                placeholder="Scan or enter the QR code"
                aria-label="QR code"
                disabled={busy}
              />
              <button type="button" className="btn" onClick={() => setQrToken(DEMO_QR_TOKEN)} disabled={busy}>
                Use demo QR
              </button>
            </div>
          </div>

          {error && (
            <div className="emp-alert emp-alert-error" role="alert">
              <strong>{error.title}</strong>
              {error.hint && <span className="emp-alert-meta">{error.hint}</span>}
              {error.retryWith && (
                <button type="button" className="emp-link emp-alert-retry" onClick={retry} disabled={busy || locating}>
                  Try again
                </button>
              )}
            </div>
          )}

          <button type="submit" className="emp-btn-brand" disabled={busy || !inside || !qrToken}>
            {busy ? 'Verifying...' : actionLabel}
          </button>
        </form>
      </div>
    </div>
  )
}

export default CheckPanel
