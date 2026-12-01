import { useCallback, useEffect, useState } from 'react'
import { fetchExpensePrediction } from '../services/predictionService'

/** status: 'loading' | 'ready' | 'insufficient' | 'error' */
export function usePrediction({ history, today, horizon = 3 }) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null })
  const [nonce, setNonce] = useState(0)
  const signature = history.map((h) => `${h.key}:${h.total}`).join('|')

  useEffect(() => {
    const ctrl = new AbortController()
    setState((s) => ({ ...s, status: 'loading' }))
    fetchExpensePrediction({ history, today, horizon, signal: ctrl.signal })
      .then((data) => setState({ status: 'ready', data, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: error.code === 'INSUFFICIENT_HISTORY' ? 'insufficient' : 'error', data: null, error })
      })
    return () => ctrl.abort()
    // history identity changes every render upstream; the signature captures its content
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [signature, horizon, nonce])

  const refresh = useCallback(() => setNonce((n) => n + 1), [])
  return { ...state, refresh }
}
