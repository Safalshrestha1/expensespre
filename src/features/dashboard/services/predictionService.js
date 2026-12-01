import { monthKeyOf, monthKeyShift, monthLabel } from '../lib/dates'

/**
 * Expense prediction service.
 *
 * ── Plugging in the Django + Python ML API ───────────────────────────────────────────────
 * Set VITE_PREDICTION_API_URL (e.g. http://localhost:8000/api/predictions/expenses/).
 * The service then POSTs:
 *   {
 *     "currency": "NPR",
 *     "start_month": "2026-11",           // first month to forecast (the current, in-progress month)
 *     "horizon": 3,                        // number of months to forecast
 *     "history": [                         // completed months, oldest first
 *       { "month": "2026-10", "total_expenses": 71200, "income": 82000, "by_category": { "food": 16400, ... } }
 *     ]
 *   }
 * and expects:
 *   {
 *     "model":       { "name": "xgboost-expense-forecaster", "version": "1.2.0" },
 *     "predictions": [ { "month": "2026-11", "amount": 74100, "lower": 69000, "upper": 79500 }, ... ],
 *     "insights":    [ { "title": "...", "body": "...", "tone": "info|success|warning|danger" } ]   // optional
 *   }
 * If the call fails or the response is malformed, we fall back to the local baseline below and
 * flag it (`source: 'baseline'`, `fallbackReason`) so the UI never presents it as an ML result.
 * ─────────────────────────────────────────────────────────────────────────────────────────
 */
const API_URL = import.meta.env?.VITE_PREDICTION_API_URL
export const MIN_HISTORY_MONTHS = 3

const roundTo = (n, step = 100) => Math.max(0, Math.round(n / step) * step)

/** Simple statistical baseline (NOT machine learning): recent level + damped linear trend, with a residual-based range. */
export function baselineForecast(history, { horizon = 3, today = new Date() } = {}) {
  const recent = history.slice(-6).map((h) => h.total)
  const n = recent.length
  const xm = (n - 1) / 2
  const ym = recent.reduce((a, b) => a + b, 0) / n
  let num = 0
  let den = 0
  recent.forEach((y, i) => {
    num += (i - xm) * (y - ym)
    den += (i - xm) ** 2
  })
  const slope = den ? num / den : 0
  const intercept = ym - slope * xm
  const sd = Math.sqrt(recent.reduce((s, y, i) => s + (y - (intercept + slope * i)) ** 2, 0) / Math.max(1, n - 2))
  const level = recent.slice(-3).reduce((a, b) => a + b, 0) / Math.min(3, n)
  const start = monthKeyOf(today)

  const points = Array.from({ length: horizon }, (_, i) => {
    const key = monthKeyShift(start, i)
    const amount = roundTo(level + slope * 0.5 * (i + 2))
    const spread = sd * (1 + 0.2 * i)
    return { key, label: monthLabel(key), amount, lower: roundTo(amount - spread), upper: roundTo(amount + spread) }
  })
  return { source: 'baseline', model: null, points }
}

function normalizeApi(json, { horizon, today }) {
  if (!Array.isArray(json?.predictions) || json.predictions.length === 0) throw new Error('Malformed prediction response')
  const points = json.predictions.slice(0, horizon).map((p) => {
    if (!/^\d{4}-\d{2}$/.test(p.month) || !Number.isFinite(p.amount)) throw new Error('Malformed prediction point')
    return { key: p.month, label: monthLabel(p.month), amount: p.amount, lower: p.lower ?? p.amount, upper: p.upper ?? p.amount }
  })
  const insights = Array.isArray(json.insights)
    ? json.insights.filter((i) => i?.title && i?.body).map((i, k) => ({ id: `api-${k}`, tone: i.tone ?? 'info', title: i.title, body: i.body }))
    : null
  return { source: 'api', model: json.model ?? null, points, insights }
}

/** Returns { source, model, points, nextMonth, insights?, fallbackReason?, generatedAt } or throws on insufficient history. */
export async function fetchExpensePrediction({ history, today = new Date(), horizon = 3, signal } = {}) {
  if (history.length < MIN_HISTORY_MONTHS) {
    const err = new Error(`At least ${MIN_HISTORY_MONTHS} completed months of transactions are needed to forecast.`)
    err.code = 'INSUFFICIENT_HISTORY'
    throw err
  }
  const startMonth = monthKeyOf(today)
  let result
  let fallbackReason = null

  if (API_URL) {
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currency: 'NPR',
          start_month: startMonth,
          horizon,
          history: history.map((h) => ({ month: h.key, total_expenses: h.total, income: h.income, by_category: h.byCategory })),
        }),
        signal,
      })
      if (!res.ok) throw new Error(`Prediction API responded ${res.status}`)
      result = normalizeApi(await res.json(), { horizon, today })
    } catch (e) {
      if (e.name === 'AbortError') throw e
      fallbackReason = e.message
    }
  }
  result ??= { ...baselineForecast(history, { horizon, today }), fallbackReason }

  const nextKey = monthKeyShift(startMonth, 1)
  return { ...result, nextMonth: result.points.find((p) => p.key === nextKey) ?? result.points[1] ?? result.points[0], generatedAt: new Date().toISOString() }
}
