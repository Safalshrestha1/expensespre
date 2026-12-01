const defaultApiBaseUrl = `${window.location.protocol}//${window.location.hostname}:8000/api`
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || defaultApiBaseUrl).replace(/\/$/, '')
let csrfToken = ''

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

function getErrorMessage(payload, fallback) {
  if (typeof payload === 'string') return payload
  if (payload?.detail) return String(payload.detail)
  if (payload && typeof payload === 'object') {
    const [field, value] = Object.entries(payload)[0] || []
    const message = Array.isArray(value) ? value[0] : value
    if (field && message) return `${field}: ${message}`
  }
  return fallback
}

async function fetchJson(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: { Accept: 'application/json', ...options.headers },
    })
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(`Could not connect to the backend at ${API_BASE_URL}. Start the Django server and try again.`)
  }

  const text = response.status === 204 ? '' : await response.text()
  let payload = null
  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = text
    }
  }
  if (!response.ok) {
    throw new ApiError(getErrorMessage(payload, `Request failed (${response.status}).`), response.status, payload)
  }
  if (payload?.csrfToken) csrfToken = payload.csrfToken
  return payload
}

async function loadCsrfToken() {
  const response = await fetchJson('/auth/csrf/', { method: 'GET', cache: 'no-store' })
  if (!response?.csrfToken) throw new ApiError('The backend did not return a CSRF token.')
  csrfToken = response.csrfToken
}

export async function apiRequest(path, { method = 'GET', body, signal } = {}) {
  const upperMethod = method.toUpperCase()
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (!['GET', 'HEAD', 'OPTIONS'].includes(upperMethod)) {
    if (!csrfToken) await loadCsrfToken()
    headers['X-CSRFToken'] = csrfToken
  }

  return fetchJson(path, {
    method: upperMethod,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })
}
