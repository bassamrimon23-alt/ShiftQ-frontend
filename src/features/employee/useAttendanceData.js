import { useCallback, useEffect, useState } from 'react'
import { getHistory, getSummary, getTodayOverview, SHIFT } from '../../services/attendanceService'

// Loads everything the employee attendance screens need:
// today's record, the employee's shift, the history and the monthly summary.
export function useAttendanceData(userId) {
  const [state, setState] = useState({
    loading: true,
    error: null,
    today: null,
    shift: SHIFT,
    history: [],
    summary: null,
  })

  const reload = useCallback(async () => {
    try {
      const [{ today, shift }, history, summary] = await Promise.all([
        getTodayOverview(userId),
        getHistory(userId),
        getSummary(userId),
      ])
      setState({ loading: false, error: null, today, shift, history, summary })
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }))
    }
  }, [userId])

  useEffect(() => {
    reload()
  }, [reload])

  return { ...state, reload }
}
