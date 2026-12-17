import { useCallback, useEffect, useState } from 'react'
import { cancelRewardRequest, getPointsOverview, requestReward } from '../../services/pointsService'

// Loads the points overview for the Rewards screen and exposes the two actions.
export function usePointsData(userId) {
  const [state, setState] = useState({ loading: true, error: null, data: null })

  const reload = useCallback(async () => {
    try {
      const data = await getPointsOverview(userId)
      setState({ loading: false, error: null, data })
    } catch (err) {
      setState((s) => ({ ...s, loading: false, error: err.message }))
    }
  }, [userId])

  useEffect(() => {
    reload()
  }, [reload])

  const redeem = useCallback(
    async (rewardId) => {
      const request = await requestReward(userId, rewardId)
      await reload()
      return request
    },
    [userId, reload]
  )

  const cancel = useCallback(
    async (requestId) => {
      await cancelRewardRequest(userId, requestId)
      await reload()
    },
    [userId, reload]
  )

  return { ...state, reload, redeem, cancel }
}
