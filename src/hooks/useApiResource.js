import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api'

export default function useApiResource(endpoint) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async (signal) => {
    setLoading(true)
    try {
      const result = await apiRequest(endpoint, { signal })
      setData(result)
      setError('')
      return result
    } catch (requestError) {
      if (requestError.name !== 'AbortError') setError(requestError.message)
      throw requestError
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  useEffect(() => {
    const controller = new AbortController()
    setData(null)
    refresh(controller.signal).catch((requestError) => {
      if (requestError.name !== 'AbortError') setError(requestError.message)
    })
    return () => controller.abort()
  }, [refresh])

  const save = useCallback(async (method, body) => {
    try {
      const result = await apiRequest(endpoint, { method, body })
      setData(result)
      setError('')
      return result
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    }
  }, [endpoint])

  return { data, setData, loading, error, setError, refresh, save }
}
