import { OFFICE } from '../../../services/attendanceService'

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

export const lowAccuracy = (accuracy) => ({
  title: 'Location accuracy is low. Please retry.',
  hint: `Your GPS accuracy is ±${accuracy} m but ±${OFFICE.maxAccuracyM} m or better is needed. Move near a window or outdoors and retry.`,
  retry: true,
})

// Errors coming back from the Verification Service (mock now, Backend later).
export function submitError(err, distanceM) {
  const outside = err.distanceM ?? distanceM
  switch (err.code) {
    case 'no_location':
      return { title: 'Detect your location first', hint: 'Tap "Detect my location" in step 1.', retry: false }
    case 'low_accuracy':
      return lowAccuracy('?')
    case 'outside_area':
      return {
        title: 'You are outside the allowed work area',
        hint:
          outside != null
            ? `You are ${outside} m from ${OFFICE.name}. Move within ${OFFICE.radiusM} m and try again.`
            : `Move within ${OFFICE.radiusM} m of ${OFFICE.name} and try again.`,
        retry: true,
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
    case 'no_internet':
      return NO_INTERNET
    case 'timeout':
      return { title: 'The server took too long to respond', hint: 'Please try again in a moment.', retry: true }
    default:
      return { title: err.message || 'Something went wrong', hint: 'Please try again.', retry: true }
  }
}
