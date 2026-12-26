import { USE_BACKEND } from '../../../api/backend'
import { OFFICE } from '../../../services/attendanceService'

// With the real backend we don't know the branch name, only the distance the server measured.
const PLACE = USE_BACKEND ? 'your workplace' : OFFICE.name

// Every success / failure message of the GPS check-in flow lives here, so the wording is
// easy to review and change. Each message has a title, a hint (what to do next) and whether
// a "Try again" button makes sense.

// navigator.geolocation error codes: 1 = denied, 2 = unavailable, 3 = timeout.
export function geolocationError(err) {
  if (err?.code === 1) {
    return {
      title: 'Location permission denied',
      hint: 'Allow location access for this site in your browser settings, then try again. You can also use the demo location.',
      retry: true,
    }
  }
  if (err?.code === 3) {
    return {
      title: 'Getting your location took too long',
      hint: 'Your GPS signal may be weak. Move near a window or outdoors and try again.',
      retry: true,
    }
  }
  return {
    title: 'Could not get your location',
    hint: 'Make sure GPS is turned on, then try again.',
    retry: true,
  }
}

export const GPS_UNSUPPORTED = {
  title: 'Location is not supported on this device',
  hint: 'Use the demo location or open ShiftIQ on another device.',
  retry: false,
}

export const NO_INTERNET = {
  title: 'No internet connection',
  hint: 'Check your connection and try again. Nothing was recorded.',
  retry: true,
}

export const lowAccuracy = (accuracy, max = OFFICE.maxAccuracyM) => ({
  title: 'Location accuracy is low. Please retry.',
  hint: `Your GPS accuracy is ±${accuracy ?? '?'} m but ±${max ?? '?'} m or better is needed. Move near a window or outdoors and retry.`,
  retry: true,
})

// Errors coming back from the Verification Service (mock now, Backend later).
export function submitError(err, distanceM) {
  const outside = err.distanceM ?? distanceM
  switch (err.code) {
    case 'no_location':
      return { title: 'Detect your location first', hint: 'Tap "Detect my location" in step 1.', retry: false }
    case 'low_accuracy':
      return lowAccuracy(err.accuracy, err.maxAccuracy)
    case 'outside_area': {
      const radius = err.allowedRadiusM ?? OFFICE.radiusM
      return {
        title: 'You are outside the allowed work area',
        hint:
          outside != null
            ? `You are ${outside} m from ${PLACE}. Move within ${radius} m and try again.`
            : `Move within ${radius} m of ${PLACE} and try again.`,
        retry: true,
      }
    }
    case 'invalid_qr':
      return { title: 'The QR code is invalid or expired', hint: 'Scan a fresh QR code from the office screen.', retry: false }
    case 'duplicate':
      return { title: 'You already checked in today', hint: 'Only one check-in per shift is allowed.', retry: false }
    case 'no_active_checkin':
      return { title: 'No active check-in found', hint: 'You need to check in before you can check out.', retry: false }
    case 'unknown_device':
      return { title: 'Unknown device', hint: 'This device is not registered. Ask HR to verify it.', retry: false }
    case 'no_shift':
      return { title: 'No shift assigned', hint: 'Please contact HR.', retry: false }
    case 'outside_shift':
      return { title: 'Check-in is outside your scheduled shift', hint: 'You can only check in during your shift hours.', retry: false }
    case 'already_checked_out':
      return { title: 'You already checked out', hint: 'Only one check-out per shift is allowed.', retry: false }
    case 'needs_correction':
      return { title: 'This record is too old to close', hint: 'Send an attendance correction request instead.', retry: false }
    case 'forbidden':
      return { title: "This account can't use attendance", hint: 'Sign in with an employee account.', retry: false }
    case 'busy':
      return { title: 'The server is busy', hint: 'Please try again in a moment.', retry: true }
    case 'no_internet':
      return NO_INTERNET
    case 'timeout':
      return { title: 'The server took too long to respond', hint: 'Please try again in a moment.', retry: true }
    default:
      return { title: err.message || 'Something went wrong', hint: 'Please try again.', retry: true }
  }
}
