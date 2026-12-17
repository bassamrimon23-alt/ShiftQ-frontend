import { useCallback, useEffect, useState } from 'react'
import { distanceMeters, OFFICE } from '../../services/attendanceService'

// Distance between the employee and the office, for the "Location ready · 42 m" line.
// It never pops up the browser's permission prompt by itself: the position is read
// automatically only when location access is already allowed. Otherwise the user can
// ask for it with request().
//   status: 'idle' | 'loading' | 'ready' | 'denied'
export function useOfficeDistance() {
  const [state, setState] = useState({ status: 'idle', meters: null })

  const request = useCallback(() => {
    if (!navigator.geolocation) {
      setState({ status: 'denied', meters: null })
      return
    }
    setState({ status: 'loading', meters: null })
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setState({
          status: 'ready',
          meters: distanceMeters(
            pos.coords.latitude,
            pos.coords.longitude,
            OFFICE.latitude,
            OFFICE.longitude
          ),
        }),
      () => setState({ status: 'denied', meters: null }),
      { timeout: 10000, maximumAge: 60000 }
    )
  }, [])

  useEffect(() => {
    let cancelled = false
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((permission) => {
        if (!cancelled && permission.state === 'granted') request()
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [request])

  return { ...state, request, insideOffice: state.meters != null && state.meters <= OFFICE.radiusM }
}
