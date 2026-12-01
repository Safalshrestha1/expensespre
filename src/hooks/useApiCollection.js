import { useCallback, useEffect, useState } from 'react'
import { apiRequest } from '../api'

export default function useApiCollection(endpoint) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async (signal) => {
    setLoading(true)
    try {
      const result = await apiRequest(endpoint, { signal })
      if (!Array.isArray(result)) throw new Error('The backend returned an invalid list response.')
      setItems(result)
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
    refresh(controller.signal).catch((requestError) => {
      if (requestError.name !== 'AbortError') setError(requestError.message)
    })
    return () => controller.abort()
  }, [refresh])

  const create = useCallback(async (data) => {
    try {
      const created = await apiRequest(endpoint, { method: 'POST', body: data })
      setItems((current) => [...current, created])
      setError('')
      return created
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    }
  }, [endpoint])

  const update = useCallback(async (id, data) => {
    try {
      const updated = await apiRequest(`${endpoint}${id}/`, { method: 'PATCH', body: data })
      setItems((current) => current.map((item) => item.id === id ? updated : item))
      setError('')
      return updated
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    }
  }, [endpoint])

  const remove = useCallback(async (id) => {
    try {
      await apiRequest(`${endpoint}${id}/`, { method: 'DELETE' })
      setItems((current) => current.filter((item) => item.id !== id))
      setError('')
    } catch (requestError) {
      setError(requestError.message)
      throw requestError
    }
  }, [endpoint])

  return { items, loading, error, setError, refresh, create, update, remove }
}
